import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction, Dispatch } from '@reduxjs/toolkit'
import type { AuthUser } from '@/shared/types'
import { getAuthUser, saveAuthUser, clearAuthUser } from './authUtils'

export interface AuthState {
  user: AuthUser | null
}

const initialState = (): AuthState => ({
  user: getAuthUser(),
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload
    },
    resetAuthUser: (state) => {
      state.user = null
    },
  },
})

const { setAuthUser, resetAuthUser } = authSlice.actions

export const login = (user: Omit<AuthUser, 'token'>) => (dispatch: Dispatch) => {
  const authUser = saveAuthUser(user)
  dispatch(setAuthUser(authUser))
}

export const logout = () => (dispatch: Dispatch) => {
  clearAuthUser()
  dispatch(resetAuthUser())
}

interface StateWithAuth {
  auth: AuthState
}

export const selectAuthUser = (state: StateWithAuth): AuthUser | null =>
  state.auth.user

export const selectIsAuthenticated = (state: StateWithAuth): boolean =>
  state.auth.user !== null

export const authReducer = authSlice.reducer
