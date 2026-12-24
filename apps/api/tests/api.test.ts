import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { MemoryRepository } from '../src/repositories/memoryRepository';
import { fakeEmailTransport, lastCode, testConfig } from './helpers';

function setup() {
  const repo = new MemoryRepository();
  const email = fakeEmailTransport();
  const app = createApp({ config: testConfig(), repo, email });
  return { repo, email, app };
}

/** Full happy-path account: create -> verify OTP -> onboarding. Returns token + userId. */
async function makeUser(
  app: ReturnType<typeof createApp>,
  email: ReturnType<typeof fakeEmailTransport>,
  input: { name: string; email: string; username: string; role: 'developer' | 'client' },
) {
  const created = await request(app)
    .post('/api/v1/auth/create')
    .send({ name: input.name, email: input.email, password: 'password123' });
  expect(created.status).toBe(201);
  expect(created.body).toMatchObject({ ok: true, data: { status: 'otp_sent', email: input.email } });

  const verified = await request(app)
    .post('/api/v1/auth/verify-otp')
    .send({ email: input.email, code: lastCode(email) });
  expect(verified.status).toBe(200);
  const token = verified.body.data.token as string;
  const userId = verified.body.data.user.id as string;
  expect(verified.body.data.user).toMatchObject({ emailVerified: true, onboardingComplete: false, profile: null });

  const onboarded = await request(app)
    .post('/api/v1/auth/onboarding')
    .set('Authorization', `Bearer ${token}`)
    .send({ role: input.role, username: input.username, displayName: input.name, bio: 'Building with RAZY.' });
  expect(onboarded.status).toBe(201);
  expect(onboarded.body.data.profile).toMatchObject({
    username: input.username,
    role: input.role,
    badge: input.role,
  });
  return { token, userId };
}

describe('health + honest inactive states', () => {
  it('GET /health and /api/v1/health report configuration', async () => {
    const { app } = setup();
    for (const path of ['/health', '/api/v1/health']) {
      const res = await request(app).get(path);
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        ok: true,
        data: { status: 'ok', service: 'razy-connect-api', dbConfigured: true, emailConfigured: true },
        error: null,
      });
    }
  });

  it('with no DB: health shows dbConfigured false, DB endpoints 503, validation still 400', async () => {
    const app = createApp({ config: testConfig(), repo: null });
    const health = await request(app).get('/health');
    expect(health.body.data).toMatchObject({ dbConfigured: false, emailConfigured: false });

    const check = await request(app).post('/api/v1/auth/check-email').send({ email: 'rishi@example.com' });
    expect(check.status).toBe(503);
    expect(check.body.error.code).toBe('db_not_configured');

    const invalid = await request(app).post('/api/v1/auth/check-email').send({ email: 'not-an-email' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('validation_error');
  });

  it('with DB but no email transport: create -> 503 email_not_configured, no account', async () => {
    const repo = new MemoryRepository();
    const app = createApp({ config: testConfig(), repo }); // real transport: unconfigured
    const res = await request(app)
      .post('/api/v1/auth/create')
      .send({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('email_not_configured');
    expect(await repo.findUserByEmail('rishi@example.com')).toBeNull();
  });
});

describe('auth flow over HTTP', () => {
  it('create -> verify -> onboarding -> me -> login', async () => {
    const { app, email } = setup();
    const { token } = await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });

    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.user).toMatchObject({
      email: 'rishi@example.com',
      emailVerified: true,
      onboardingComplete: true,
    });
    expect(me.body.data.user.profile.username).toBe('rishi');

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rishi@example.com', password: 'password123' });
    expect(login.status).toBe(200);
    expect(login.body.data.token).toBeTruthy();

    const duplicate = await request(app)
      .post('/api/v1/auth/create')
      .send({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error).toMatchObject({ code: 'account_exists', redirect: 'login' });

    const missing = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ghost@example.com', password: 'password123' });
    expect(missing.status).toBe(404);
    expect(missing.body.error).toMatchObject({ code: 'account_not_found', redirect: 'create' });
  });

  it('resend-otp inside 60s -> 429 otp_cooldown with retryAfterSeconds', async () => {
    const { app } = setup();
    await request(app)
      .post('/api/v1/auth/create')
      .send({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    const resend = await request(app)
      .post('/api/v1/auth/resend-otp')
      .send({ email: 'rishi@example.com', purpose: 'verify' });
    expect(resend.status).toBe(429);
    expect(resend.body.error.code).toBe('otp_cooldown');
    expect(resend.body.error.retryAfterSeconds).toBeGreaterThan(0);
    expect(resend.body.error.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it('forgot -> reset-password -> login with the new password; OTP is one-time', async () => {
    const { app, email } = setup();
    await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });

    const forgot = await request(app).post('/api/v1/auth/forgot').send({ email: 'rishi@example.com' });
    expect(forgot.status).toBe(200);
    const code = lastCode(email);

    const reset = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ email: 'rishi@example.com', code, newPassword: 'new-password-456' });
    expect(reset.status).toBe(200);
    expect(reset.body.data).toEqual({ status: 'password_reset' });

    const reuse = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ email: 'rishi@example.com', code, newPassword: 'another-password-789' });
    expect(reuse.status).toBe(400);
    expect(reuse.body.error.code).toBe('otp_used');

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'rishi@example.com', password: 'new-password-456' });
    expect(login.status).toBe(200);
  });

  it('onboarding rejects the admin role with 400', async () => {
    const { app, email } = setup();
    await request(app)
      .post('/api/v1/auth/create')
      .send({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    const verified = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ email: 'rishi@example.com', code: lastCode(email) });
    const res = await request(app)
      .post('/api/v1/auth/onboarding')
      .set('Authorization', `Bearer ${verified.body.data.token}`)
      .send({ role: 'admin', username: 'rishi', displayName: 'Rishi' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('role_not_allowed');
  });

  it('protected routes require a token', async () => {
    const { app } = setup();
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('discovery, follows, saves, chat', () => {
  it('username-available returns checked suggestions when taken', async () => {
    const { app, email } = setup();
    await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });
    const res = await request(app).get('/api/v1/users/username-available?u=rishi');
    expect(res.status).toBe(200);
    expect(res.body.data.available).toBe(false);
    expect(res.body.data.suggestions.slice(0, 5)).toEqual(['Rishi1', 'rishi.', 'rishi0', 'rishi_1', 'getrishi']);

    const free = await request(app).get('/api/v1/users/username-available?u=brandnewname');
    expect(free.body.data).toEqual({ username: 'brandnewname', available: true, suggestions: [] });
  });

  it('onboarding with a taken username -> 409 username_taken with suggestions', async () => {
    const { app, email } = setup();
    await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });
    await request(app)
      .post('/api/v1/auth/create')
      .send({ name: 'Other', email: 'other@example.com', password: 'password123' });
    const verified = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ email: 'other@example.com', code: lastCode(email) });
    const res = await request(app)
      .post('/api/v1/auth/onboarding')
      .set('Authorization', `Bearer ${verified.body.data.token}`)
      .send({ role: 'client', username: 'RISHI', displayName: 'Other' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('username_taken');
    expect(res.body.error.suggestions).toContain('rishi.');
  });

  it('search, feed, profile, follow, save, and self-action rejection', async () => {
    const { app, email } = setup();
    const dev = await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });
    const client = await makeUser(app, email, {
      name: 'Asha Client',
      email: 'asha@example.com',
      username: 'asha',
      role: 'client',
    });

    const search = await request(app).get('/api/v1/users/search?q=rish&role=developer');
    expect(search.body.data.users).toHaveLength(1);
    expect(search.body.data.users[0]).toMatchObject({ username: 'rishi', badge: 'developer' });

    const feed = await request(app)
      .get('/api/v1/feed?role=developer')
      .set('Authorization', `Bearer ${client.token}`);
    expect(feed.body.data.users.map((u: { username: string }) => u.username)).toEqual(['rishi']);

    const profile = await request(app).get('/api/v1/users/rishi');
    expect(profile.status).toBe(200);
    expect(profile.body.data.profile.followersCount).toBe(0);

    const missing = await request(app).get('/api/v1/users/nobody-here');
    expect(missing.status).toBe(404);

    const selfFollow = await request(app)
      .post(`/api/v1/follows/${dev.userId}`)
      .set('Authorization', `Bearer ${dev.token}`);
    expect(selfFollow.status).toBe(400);

    await request(app).post(`/api/v1/follows/${dev.userId}`).set('Authorization', `Bearer ${client.token}`);
    await request(app)
      .post('/api/v1/saves')
      .set('Authorization', `Bearer ${client.token}`)
      .send({ targetUserId: dev.userId });

    const following = await request(app).get('/api/v1/following').set('Authorization', `Bearer ${client.token}`);
    expect(following.body.data.users[0]).toMatchObject({ username: 'rishi', isFollowing: true, followersCount: 1 });

    const saved = await request(app).get('/api/v1/saved').set('Authorization', `Bearer ${client.token}`);
    expect(saved.body.data.users[0]).toMatchObject({ username: 'rishi', isSaved: true });

    const selfSave = await request(app)
      .post('/api/v1/saves')
      .set('Authorization', `Bearer ${dev.token}`)
      .send({ targetUserId: dev.userId });
    expect(selfSave.status).toBe(400);

    await request(app).delete(`/api/v1/follows/${dev.userId}`).set('Authorization', `Bearer ${client.token}`);
    await request(app).delete(`/api/v1/saves/${dev.userId}`).set('Authorization', `Bearer ${client.token}`);
    const followingAfter = await request(app)
      .get('/api/v1/following')
      .set('Authorization', `Bearer ${client.token}`);
    expect(followingAfter.body.data.users).toHaveLength(0);
  });

  it('chat: start reuses the pair, messages flow, outsiders get 403, self-chat 400', async () => {
    const { app, email } = setup();
    const dev = await makeUser(app, email, {
      name: 'Rishi Singh',
      email: 'rishi@example.com',
      username: 'rishi',
      role: 'developer',
    });
    const client = await makeUser(app, email, {
      name: 'Asha Client',
      email: 'asha@example.com',
      username: 'asha',
      role: 'client',
    });
    const outsider = await makeUser(app, email, {
      name: 'Out Sider',
      email: 'out@example.com',
      username: 'outsider',
      role: 'client',
    });

    const selfChat = await request(app)
      .post('/api/v1/conversations')
      .set('Authorization', `Bearer ${dev.token}`)
      .send({ userId: dev.userId });
    expect(selfChat.status).toBe(400);

    const started = await request(app)
      .post('/api/v1/conversations')
      .set('Authorization', `Bearer ${client.token}`)
      .send({ userId: dev.userId });
    expect(started.status).toBe(200);
    const conversationId = started.body.data.conversation.id;
    expect(started.body.data.conversation.otherUser.username).toBe('rishi');
    expect(started.body.data.conversation.lastMessage).toBeNull();

    const restarted = await request(app)
      .post('/api/v1/conversations')
      .set('Authorization', `Bearer ${dev.token}`)
      .send({ userId: client.userId });
    expect(restarted.body.data.conversation.id).toBe(conversationId);

    const sent = await request(app)
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${client.token}`)
      .send({ body: 'Hi Rishi, I need a website for my cafe.' });
    expect(sent.status).toBe(201);
    expect(sent.body.data.message).toMatchObject({ senderId: client.userId });

    const messages = await request(app)
      .get(`/api/v1/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${dev.token}`);
    expect(messages.body.data.messages).toHaveLength(1);
    expect(messages.body.data.messages[0].body).toContain('website for my cafe');

    const forbiddenRead = await request(app)
      .get(`/api/v1/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(forbiddenRead.status).toBe(403);

    const list = await request(app).get('/api/v1/conversations').set('Authorization', `Bearer ${dev.token}`);
    expect(list.body.data.conversations).toHaveLength(1);
    expect(list.body.data.conversations[0].otherUser.username).toBe('asha');
    expect(list.body.data.conversations[0].lastMessage.body).toContain('website for my cafe');
  });
});
