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

export type UserProfileChanges = Pick<User, 'email' | 'name' | 'birthDate' | 'gender' | 'cityId' | 'about' | 'avatarUrl'>

export const updateUser = createAsyncThunk<
  User,
  { id: string; changes: UserProfileChanges },
  { state: { users: UsersState }; rejectValue: string }
>(
  'users/updateUser',
  async ({ id, changes }, { getState, rejectWithValue }) => {
    const users = getState().users.items
    const current = users.find((user) => user.id === id)
    if (!current) return rejectWithValue('Пользователь не найден')

    const email = changes.email.trim()
    if (users.some((user) => user.id !== id && user.email.trim().toLowerCase() === email.toLowerCase())) {
      return rejectWithValue('Email уже используется')
    }

    const profile = {
      email,
      name: changes.name,
      birthDate: changes.birthDate,
      gender: changes.gender,
      cityId: changes.cityId,
      about: changes.about,
      avatarUrl: changes.avatarUrl,
    }
    const updated = { ...current, ...profile }
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)
      const registeredUsers: User[] = stored ? JSON.parse(stored) : []
      if (!Array.isArray(registeredUsers)) throw new Error('Некорректные данные')
      const index = registeredUsers.findIndex((user) => user.id === id)
      if (index !== -1) {
        registeredUsers[index] = { ...registeredUsers[index], ...profile }
        localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(registeredUsers))
      }
      return updated
    } catch {
      return rejectWithValue('Не удалось сохранить изменения. Попробуйте ещё раз')
    }
  },
)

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
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.items.findIndex((user) => user.id === action.payload.id)
        if (index !== -1) state.items[index] = action.payload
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
