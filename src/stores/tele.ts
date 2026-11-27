import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  CHAT_MESSAGES,
  CONSULTS,
  DOCTORS,
  PATIENTS,
  PRESCRIPTIONS,
  QUEUE,
} from '@/data/mock'
import { SPECIALTIES } from '@/data/specialties'
import type {
  ChatMessage,
  Consult,
  ConsultStatus,
  Doctor,
  Patient,
  Prescription,
  PrescriptionDrug,
  QueueEntry,
  Specialty,
} from '@/data/types'

/** Persisted clinical note draft, keyed by consult id. */
export type NoteDrafts = Record<number, string>

/** Persisted consult-list filters. */
export interface ConsultFilterState {
  status: string
  type: string
}

interface TeleState {
  doctors: Doctor[]
  specialties: Specialty[]
  patients: Patient[]
  consults: Consult[]
  queue: QueueEntry[]
  prescriptions: Prescription[]
  messages: ChatMessage[]

  // persisted UI / drafts
  consultFilters: ConsultFilterState
  /** clinical note drafts keyed by consultId */
  noteDrafts: NoteDrafts

  // Consult lifecycle
  setConsultStatus: (id: number, status: ConsultStatus, duration?: number) => void
  /** Move a scheduled/waiting consult into `in_progress`. */
  startConsult: (id: number) => void
  /** End an in-progress consult, recording its duration. */
  endConsult: (id: number, durationMinutes: number) => void

  // Queue
  /** Pull the next (or a specific) waiting patient from the queue into the room. */
  callNext: (queueId?: number) => QueueEntry | null

  // Prescriptions
  addPrescription: (p: {
    patientId: number
    doctorId: number
    consultId: number | null
    drugs: PrescriptionDrug[]
    notes: string
  }) => Prescription

  // Notes (autosaved drafts)
  setNoteDraft: (consultId: number, text: string) => void
  getNoteDraft: (consultId: number) => string

  // Chat
  sendChatMessage: (consultId: number, sender: 'doctor' | 'patient', text: string) => ChatMessage
  messagesFor: (consultId: number) => ChatMessage[]

  // Filters
  setConsultFilters: (patch: Partial<ConsultFilterState>) => void

  reset: () => void
}

let seq = 5000
const nextId = () => ++seq

/** Generate a demo digital-prescription validation code. */
function genValidationCode(): string {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase()
  return `TM-${part()}-${new Date().getFullYear()}`
}

export const useTeleStore = create<TeleState>()(
  persist(
    (set, get) => ({
      doctors: DOCTORS,
      specialties: SPECIALTIES,
      patients: PATIENTS,
      consults: CONSULTS,
      queue: QUEUE,
      prescriptions: PRESCRIPTIONS,
      messages: CHAT_MESSAGES,

      consultFilters: { status: '', type: '' },
      noteDrafts: {},

      setConsultStatus(id, status, duration) {
        set({
          consults: get().consults.map((c) =>
            c.id === id ? { ...c, status, duration: duration ?? c.duration } : c
          ),
        })
      },
      startConsult(id) {
        set({
          consults: get().consults.map((c) => (c.id === id ? { ...c, status: 'in_progress' } : c)),
          // remove from the waiting queue if present
          queue: get().queue.filter((q) => q.consultId !== id),
        })
      },
      endConsult(id, durationMinutes) {
        set({
          consults: get().consults.map((c) =>
            c.id === id ? { ...c, status: 'completed', duration: durationMinutes } : c
          ),
        })
      },

      callNext(queueId) {
        const ordered = [...get().queue].sort((a, b) => {
          if (a.priority !== b.priority) return a.priority === 'priority' ? -1 : 1
          return +new Date(a.enteredAt) - +new Date(b.enteredAt)
        })
        const entry = queueId != null ? get().queue.find((q) => q.id === queueId) ?? null : ordered[0] ?? null
        if (!entry) return null
        set({
          queue: get().queue.filter((q) => q.id !== entry.id),
          consults: get().consults.map((c) =>
            c.id === entry.consultId ? { ...c, status: 'in_progress' } : c
          ),
        })
        return entry
      },

      addPrescription(p) {
        const id = nextId()
        const prescription: Prescription = {
          ...p,
          id,
          date: new Date().toISOString(),
          validationCode: genValidationCode(),
        }
        set({ prescriptions: [prescription, ...get().prescriptions] })
        return prescription
      },

      setNoteDraft(consultId, text) {
        set({ noteDrafts: { ...get().noteDrafts, [consultId]: text } })
      },
      getNoteDraft(consultId) {
        return get().noteDrafts[consultId] ?? ''
      },

      sendChatMessage(consultId, sender, text) {
        const msg: ChatMessage = { id: nextId(), consultId, sender, text, at: new Date().toISOString() }
        set({ messages: [...get().messages, msg] })
        return msg
      },
      messagesFor(consultId) {
        return get()
          .messages.filter((m) => m.consultId === consultId)
          .sort((a, b) => +new Date(a.at) - +new Date(b.at))
      },

      setConsultFilters(patch) {
        set({ consultFilters: { ...get().consultFilters, ...patch } })
      },

      reset() {
        set({
          doctors: DOCTORS,
          specialties: SPECIALTIES,
          patients: PATIENTS,
          consults: CONSULTS,
          queue: QUEUE,
          prescriptions: PRESCRIPTIONS,
          messages: CHAT_MESSAGES,
          consultFilters: { status: '', type: '' },
          noteDrafts: {},
        })
      },
    }),
    {
      name: 'tm-tele',
      // Persist mutable data + drafts + filters.
      partialize: (s) => ({
        consults: s.consults,
        queue: s.queue,
        prescriptions: s.prescriptions,
        messages: s.messages,
        consultFilters: s.consultFilters,
        noteDrafts: s.noteDrafts,
      }),
    }
  )
)
