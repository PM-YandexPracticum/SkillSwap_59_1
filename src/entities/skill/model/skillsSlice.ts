
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchSkills } from '@/api/skills'
import type { Skill } from './types'

export type SkillsStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface SkillsState {
  items: Skill[]
  status: SkillsStatus
  error: string | null
}

export interface SkillsSliceState {
  skills: SkillsState
}

export const initialSkillsState: SkillsState = {
  items: [],
  status: 'idle',
  error: null,
}

export const loadSkills = createAsyncThunk<Skill[], void, { rejectValue: string }>(
  'skills/loadSkills',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchSkills()
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Не удалось загрузить навыки',
      )
    }
  },
)

const skillsSlice = createSlice({
  name: 'skills',
  initialState: initialSkillsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadSkills.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadSkills.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadSkills.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload ?? action.error.message ?? 'Не удалось загрузить навыки'
      })
  },
})

export const selectSkills = (state: SkillsSliceState): Skill[] =>
  state.skills.items

export const selectSkillsStatus = (state: SkillsSliceState): SkillsStatus =>
  state.skills.status

export const selectSkillsError = (state: SkillsSliceState): string | null =>
  state.skills.error

export const selectSkillById = (
  state: SkillsSliceState,
  skillId: string,
): Skill | undefined =>
  state.skills.items.find((skill) => skill.id === skillId)

export const selectSkillByAuthorId = (
  state: SkillsSliceState,
  authorId: string,
): Skill | undefined =>
  state.skills.items.find((skill) => skill.authorId === authorId)

export default skillsSlice.reducer
