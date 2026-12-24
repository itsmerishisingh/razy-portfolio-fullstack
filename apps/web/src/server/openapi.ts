export const openApiSpec = {
  openapi:"3.0.3", info:{ title:"RAZY Portfolio API", version:"1.0.0", description:"Public portfolio data, contact form and admin endpoints for Rishi Singh (RAZY)." },
  servers:[{url:"/api/v1"}],
  paths:{
    "/health":{get:{summary:"Health check",responses:{"200":{description:"OK"}}}},
    "/projects":{get:{summary:"List projects",responses:{"200":{description:"OK"}}}},
    "/projects/{slug}":{get:{summary:"Get project",parameters:[{name:"slug",in:"path",required:true,schema:{type:"string"}}],responses:{"200":{description:"OK"},"404":{description:"Not found"}}}},
    "/skills":{get:{summary:"List skill groups",responses:{"200":{description:"OK"}}}},
    "/profile":{get:{summary:"Public profile",responses:{"200":{description:"OK"}}}},
    "/faq":{get:{summary:"FAQ list",responses:{"200":{description:"OK"}}}},
    "/blog":{get:{summary:"List published blog posts",responses:{"200":{description:"OK"}}}},
    "/blog/{slug}":{get:{summary:"Get blog post",parameters:[{name:"slug",in:"path",required:true,schema:{type:"string"}}],responses:{"200":{description:"OK"},"404":{description:"Not found"}}}},
    "/contact":{post:{summary:"Send contact message (rate limited 5/10min/IP, honeypot field 'website')",requestBody:{required:true,content:{"application/json":{schema:{type:"object",required:["name","email","subject","message"],properties:{name:{type:"string"},email:{type:"string",format:"email"},subject:{type:"string"},message:{type:"string"},website:{type:"string",description:"Honeypot — leave empty"}}}}}},responses:{"201":{description:"Received"},"400":{description:"Validation error"},"429":{description:"Rate limited"},"503":{description:"Backend not configured"}}}},
    "/admin/stats":{get:{summary:"Admin stats (Bearer Supabase JWT, admin only)",security:[{bearerAuth:[]}],responses:{"200":{description:"OK"},"401":{description:"Unauthorized"},"403":{description:"Forbidden"}}}},
    "/admin/messages":{get:{summary:"List contact messages (admin)",security:[{bearerAuth:[]}],responses:{"200":{description:"OK"}}},patch:{summary:"Update message status (admin)",security:[{bearerAuth:[]}],responses:{"200":{description:"OK"}}}},
    "/admin/projects":{post:{summary:"Create project (admin)",security:[{bearerAuth:[]}],responses:{"201":{description:"Created"}}}},
  },
  components:{ securitySchemes:{ bearerAuth:{type:"http",scheme:"bearer",bearerFormat:"JWT"} } },
};
