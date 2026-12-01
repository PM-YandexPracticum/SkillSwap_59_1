import { configureStore } from '@reduxjs/toolkit'
import { citiesReducer } from '@/entities/city'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { usersReducer } from '@/entities/user'
import { favoritesReducer } from '@/features/favorites'
import { filtersReducer } from '@/features/filters'
import { authReducer } from '@/features/auth'
import { notificationsReducer } from '@/features/notifications'

export const store = configureStore({
  reducer: {
    cities: citiesReducer,
    categories: categoriesReducer,
    users: usersReducer,
    filters: filtersReducer,
    skills: skillsReducer,
    favorites: favoritesReducer,
    auth: authReducer,
    notifications: notificationsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
