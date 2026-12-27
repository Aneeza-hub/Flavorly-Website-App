import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, fonts } from '../theme/index.js'
import { useApp } from '../context/AppContext.js'
import SplashScreen from '../screens/SplashScreen.js'
import OnboardingScreen from '../screens/OnboardingScreen.js'
import AuthScreen from '../screens/AuthScreen.js'
import HomeScreen from '../screens/HomeScreen.js'
import ExploreScreen from '../screens/ExploreScreen.js'
import CategoriesScreen from '../screens/CategoriesScreen.js'
import RecipeDetailScreen from '../screens/RecipeDetailScreen.js'
import CookingScreen from '../screens/CookingScreen.js'
import RecipeFormScreen from '../screens/RecipeFormScreen.js'
import PlannerScreen from '../screens/PlannerScreen.js'
import RecipePickerScreen from '../screens/RecipePickerScreen.js'
import GroceryScreen from '../screens/GroceryScreen.js'
import SavedScreen from '../screens/SavedScreen.js'
import CommunityScreen from '../screens/CommunityScreen.js'
import PostDetailScreen from '../screens/PostDetailScreen.js'
import CreatePostScreen from '../screens/CreatePostScreen.js'
import BlogScreen from '../screens/BlogScreen.js'
import BlogDetailScreen from '../screens/BlogDetailScreen.js'
import ProfileScreen from '../screens/ProfileScreen.js'
import EditProfileScreen from '../screens/EditProfileScreen.js'
import AboutScreen from '../screens/AboutScreen.js'

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

const icons = { Home: 'home', Explore: 'compass', Planner: 'calendar', Saved: 'bookmark', Profile: 'person' }

function MainTabs() {
  const insets = useSafeAreaInsets()
  const { saved } = useApp()
  return (
    <Tab.Navigator
      backBehavior="history"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line, height: 62 + insets.bottom, paddingTop: 6 },
        tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? icons[route.name] : `${icons[route.name]}-outline`} size={23} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Planner" component={PlannerScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} options={{ tabBarBadge: saved.length || undefined, tabBarBadgeStyle: { backgroundColor: colors.blue, color: colors.white, fontSize: 11 } }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="Categories" component={CategoriesScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
      <Stack.Screen name="Cooking" component={CookingScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <Stack.Screen name="RecipePicker" component={RecipePickerScreen} />
      <Stack.Screen name="Grocery" component={GroceryScreen} />
      <Stack.Screen name="Community" component={CommunityScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="Blog" component={BlogScreen} />
      <Stack.Screen name="BlogDetail" component={BlogDetailScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
    </Stack.Navigator>
  )
}
