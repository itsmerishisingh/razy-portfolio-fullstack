package com.razy.portfolio.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.razy.portfolio.di.AppContainer
import com.razy.portfolio.di.SimpleViewModelFactory
import com.razy.portfolio.ui.about.AboutScreen
import com.razy.portfolio.ui.about.AboutViewModel
import com.razy.portfolio.ui.contact.ContactScreen
import com.razy.portfolio.ui.contact.ContactViewModel
import com.razy.portfolio.ui.home.HomeScreen
import com.razy.portfolio.ui.home.HomeViewModel
import com.razy.portfolio.ui.projects.ProjectDetailScreen
import com.razy.portfolio.ui.projects.ProjectsScreen
import com.razy.portfolio.ui.projects.ProjectsViewModel
import com.razy.portfolio.ui.services.ServicesScreen
import com.razy.portfolio.ui.services.ServicesViewModel
import com.razy.portfolio.ui.settings.SettingsScreen
import com.razy.portfolio.ui.settings.SettingsViewModel
import com.razy.portfolio.ui.skills.SkillsScreen
import com.razy.portfolio.ui.skills.SkillsViewModel

object Routes {
    const val HOME = "home"
    const val PROJECTS = "projects"
    const val PROJECT_DETAIL = "projects/{slug}"
    const val SKILLS = "skills"
    const val SERVICES = "services"
    const val ABOUT = "about"
    const val CONTACT = "contact"
    const val SETTINGS = "settings"

    fun projectDetail(slug: String) = "projects/$slug"
}

private val bottomTabs = listOf(
    Routes.HOME to "Home",
    Routes.PROJECTS to "Projects",
    Routes.SKILLS to "Skills",
    Routes.SERVICES to "Services",
    Routes.ABOUT to "About"
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RazyNavHost(container: AppContainer) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route

    fun navigateTab(route: String) {
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        "RAZY",
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                },
                actions = {
                    TextButton(onClick = { navController.navigate(Routes.CONTACT) }) {
                        Text("Contact")
                    }
                    TextButton(onClick = { navController.navigate(Routes.SETTINGS) }) {
                        Text("Settings")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                bottomTabs.forEach { (route, label) ->
                    NavigationBarItem(
                        selected = currentRoute == route ||
                            (route == Routes.PROJECTS &&
                                currentRoute == Routes.PROJECT_DETAIL),
                        onClick = { navigateTab(route) },
                        icon = {
                            Text(
                                label.first().toString(),
                                style = MaterialTheme.typography.titleMedium
                            )
                        },
                        label = { Text(label) }
                    )
                }
            }
        }
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = Routes.HOME,
            modifier = Modifier.padding(padding)
        ) {
            composable(Routes.HOME) {
                val vm: HomeViewModel = viewModel(
                    factory = SimpleViewModelFactory { HomeViewModel(container.repository) }
                )
                HomeScreen(
                    viewModel = vm,
                    onProjectClick = { slug ->
                        navController.navigate(Routes.projectDetail(slug))
                    },
                    onContactClick = { navController.navigate(Routes.CONTACT) }
                )
            }
            composable(Routes.PROJECTS) {
                val vm: ProjectsViewModel = viewModel(
                    factory = SimpleViewModelFactory { ProjectsViewModel(container.repository) }
                )
                ProjectsScreen(
                    viewModel = vm,
                    onProjectClick = { slug ->
                        navController.navigate(Routes.projectDetail(slug))
                    }
                )
            }
            composable(
                route = Routes.PROJECT_DETAIL,
                arguments = listOf(navArgument("slug") { type = NavType.StringType })
            ) { entry ->
                val slug = entry.arguments?.getString("slug").orEmpty()
                val vm: ProjectsViewModel = viewModel(
                    factory = SimpleViewModelFactory { ProjectsViewModel(container.repository) }
                )
                ProjectDetailScreen(
                    slug = slug,
                    viewModel = vm,
                    onContactClick = { navController.navigate(Routes.CONTACT) }
                )
            }
            composable(Routes.SKILLS) {
                val vm: SkillsViewModel = viewModel(
                    factory = SimpleViewModelFactory { SkillsViewModel(container.repository) }
                )
                SkillsScreen(viewModel = vm)
            }
            composable(Routes.SERVICES) {
                val vm: ServicesViewModel = viewModel(
                    factory = SimpleViewModelFactory { ServicesViewModel(container.repository) }
                )
                ServicesScreen(
                    viewModel = vm,
                    onContactClick = { navController.navigate(Routes.CONTACT) }
                )
            }
            composable(Routes.ABOUT) {
                val vm: AboutViewModel = viewModel(
                    factory = SimpleViewModelFactory { AboutViewModel(container.repository) }
                )
                AboutScreen(viewModel = vm)
            }
            composable(Routes.CONTACT) {
                val vm: ContactViewModel = viewModel(
                    factory = SimpleViewModelFactory { ContactViewModel(container.repository) }
                )
                ContactScreen(viewModel = vm)
            }
            composable(Routes.SETTINGS) {
                val vm: SettingsViewModel = viewModel(
                    factory = SimpleViewModelFactory {
                        SettingsViewModel(container.settingsStore, container.repository)
                    }
                )
                SettingsScreen(viewModel = vm)
            }
        }
    }
}
