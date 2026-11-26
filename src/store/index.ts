import { configureStore } from '@reduxjs/toolkit'
import { citiesReducer } from '@/entities/city'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { usersReducer } from '@/entities/user'
import { favoritesReducer } from '@/features/favorites';
// Импортируй свои slice'ы здесь по мере их создания:
// import authReducer from '@/features/auth/model/authSlice'

export const store = configureStore({
  reducer: {
    cities: citiesReducer,
    categories: categoriesReducer,
    users: usersReducer,
    skills: skillsReducer,
    favorites: favoritesReducer,
    // auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
