import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchUsers } from '@/api/users'
import type { User } from '@/shared/types'
import { generateId } from '@/shared/lib/helpers'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

export type UsersStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface UsersState {
  items: User[]
  status: UsersStatus
  error: string | null
}

const initialState: UsersState = {
  items: [],
  status: 'idle',
  error: null,
}

const LOAD_USERS_ERROR = 'Не удалось загрузить пользователей'

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message ? error.message : LOAD_USERS_ERROR
}

const concatUsers = async () => {
  const users = await fetchUsers()
  const registeredUsers = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS) || '[]')
  return [...users, ...registeredUsers]

}

export const loadUsers = createAsyncThunk<User[], void, { rejectValue: string }>(
  'users/loadUsers',
  async (_, { rejectWithValue }) => {
    try {
      return await concatUsers()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export type RegisterUserData = Omit<User, 'id' | 'createdAt' | 'likesCount'>

export const registerUser = createAsyncThunk<User, RegisterUserData, { rejectValue: string }>(
  'users/registerUser',
  async (user, { rejectWithValue }) => {
    try {
      const addUserToLocalStorage: User = { ...user, id: generateId(), likesCount: 0, createdAt: new Date().toISOString()}
      const registeredUsers = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS) || '[]')
      localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify([...registeredUsers, addUserToLocalStorage]))
      return addUserToLocalStorage
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadUsers.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadUsers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadUsers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? LOAD_USERS_ERROR
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items.push(action.payload)
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? LOAD_USERS_ERROR
      })

  },
})

interface StateWithUsers {
  users: UsersState
}

export const selectUsers = (state: StateWithUsers): User[] => state.users.items

export const selectUsersStatus = (state: StateWithUsers): UsersStatus => state.users.status

export const selectUsersError = (state: StateWithUsers): string | null => state.users.error

export const selectUserById = (state: StateWithUsers, userId: string): User | undefined =>
  state.users.items.find((user) => user.id === userId)

export const usersReducer = usersSlice.reducer
