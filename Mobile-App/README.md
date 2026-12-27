# Flavorly (mobile app)

The companion app to the Flavorly website: recipe discovery, meal planning, grocery lists and
community sharing. A university Human-Computer Interaction project.

Built with React Native, Expo SDK 58, JavaScript, React Navigation and AsyncStorage.

## Run it on an Android phone (Expo Go)

You need **Node.js 22.13 or newer** (`node -v` to check), VS Code and an Android phone.

1. Extract the ZIP and open the `Flavorly-App` folder in VS Code.
2. Open a terminal (Terminal > New Terminal) and run:

       npm install
       npx expo start

3. Install **Expo Go** from the Play Store.
4. Put the phone and computer on the same Wi-Fi, then scan the QR code with Expo Go.

If the phone cannot connect (common on university or public Wi-Fi), run `npx expo start --tunnel`.
Accept the prompt to install the tunnel package.

**"Project is incompatible with this version of Expo Go"**: Expo Go only opens certain SDK
versions. This app uses SDK 58. The Play Store copy is expected to move to SDK 59 in early
January 2027. If that happens, install the SDK 58 build of Expo Go from https://expo.dev/go

## Build an APK (optional)

Needs a free Expo account. The build runs on Expo's servers.

    npm install -g eas-cli
    eas login
    eas build -p android --profile preview

Answer "yes" if asked to create the project or a keystore. Download the APK from the link shown.

## Screens

| # | Screen | What you can do |
|---|--------|-----------------|
| 1 | Splash | Logo and launch |
| 2 | Onboarding | Three steps, Continue or Skip |
| 3 | Login / Signup | Validation, show password, continue as guest |
| 4 | Home | Search, recipe of the week, today's menu, categories, popular, recently added |
| 5 | Explore | Search, category, difficulty, time, sort |
| 6 | Categories | All 7 website categories |
| 7 | Recipe details | Facts, ingredients, tips, save, plan, share, edit/delete own |
| 8 | Cooking steps | Progress, previous/next, ingredients, finish; screen stays on |
| 9 | Add / edit recipe | Photo, validation, progress, unsaved-changes warning |
| 10 | Meal planner | 7 days x 3 meals, add, change, remove, clear with confirmation |
| 11 | Recipe picker | Choose a recipe for a meal slot |
| 12 | Grocery list | Made from the plan, grouped by aisle, tick, add, remove, restore |
| 13 | Saved recipes | Per account, with empty state |
| 14 | Community | Shared recipes and cooking posts, likes |
| 15 | Post details | Comments |
| 16 | Write a post | Caption, optional photo and linked recipe |
| 17 | Food blog | Search and category filters |
| 18 | Blog article | Reading view |
| 19 | Profile | Bio, interests, stats, own recipes, log out |
| 20 | Edit profile | Name, username, bio, photo, interests, cuisines |
| 21 | About | Project and data information |

## Data and limitations (please read before presenting)

- **There is no backend.** Everything is stored on the phone with AsyncStorage. Nothing syncs
  between phones or with the website.
- **Sign-in is a demo.** Passwords are stored as salted SHA-256 hashes, never as plain text, but
  this is not production security. Do not use a real password. There is no password reset.
- Each account has its own saved recipes, meal plan and grocery list. Shared recipes, posts,
  likes and comments are visible to every account on the same phone.
- The four starter cooks, their recipes and the four blog articles are the website's demo content.
  Blogs are read-only in the app. Community starter recipes have no cooking times or servings
  because the website does not provide them.
- The grocery list combines identical ingredient lines ("x 2"). It does not add up different
  quantities of the same ingredient. Aisle grouping is based on keywords.
- Uninstalling the app or clearing its data deletes everything.

## Project structure

    App.js
    src/screens      one file per screen
    src/components   reusable UI (cards, buttons, inputs, empty states, sheets)
    src/navigation   stack and bottom tabs
    src/context      app state, reducer, snackbar and confirm dialogs
    src/storage      AsyncStorage, password hashing, photo saving
    src/data         recipes, categories, community and blogs from the website
    src/utils        search, grocery list, validation, formatting
    src/theme        colours, fonts, spacing
    assets           logo, icons, recipe photos
    tests            logic tests (npm test)

## HCI principles and where to see them

| Principle | In the app |
|-----------|------------|
| Visibility of system status | Snackbars, progress bars, step counter, saved badge |
| User control and freedom | Undo on save, remove and clear; Back everywhere; guest mode |
| Error prevention | Confirm before deleting; "this will replace..." warning; unsaved-changes warning |
| Error recovery | Field-level messages that say how to fix the problem |
| Recognition over recall | Photo cards, category chips, "Saved" filter in the recipe picker |
| Accessibility | Labels on icon buttons, large touch targets, brand colours with dark text |
| Consistency | One theme, one set of components, same bookmark action everywhere |

## Testing checklist (on your phone)

- [ ] First launch: splash, onboarding, signup
- [ ] Search "biryani", then open a category and use Filter & sort
- [ ] Save a recipe, see it in Saved, remove it, press Undo
- [ ] Add recipes to the planner, change one, remove one
- [ ] Grocery list: tick an item, add your own, remove one
- [ ] Start cooking and go through the steps
- [ ] Share a recipe with a photo from your gallery
- [ ] Write a post, like it, comment on it
- [ ] Edit your profile and add a picture
- [ ] Close the app completely and reopen: everything is still there
- [ ] Log out, create a second account: its lists are empty
- [ ] Use the phone's Back button and type in forms with the keyboard open
