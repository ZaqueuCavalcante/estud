import { describe, expect, it } from 'vitest'
import { agendaColors, agendaDayKey, agendaHourToMinutes, formatAgendaHour, visibleAgendaDays } from '~/utils/agenda'

const lesson = (name: string, start: string) => ({ classId: 1, name, classroomName: null, start, end: 'H22_00' })

describe('visibleAgendaDays', () => {
  it('always shows monday to friday, even without lessons', () => {
    expect(visibleAgendaDays([]).map(d => d.short)).toEqual(['Seg', 'Ter', 'Qua', 'Qui', 'Sex'])
  })

  it('shows saturday only when it has lessons', () => {
    const days = visibleAgendaDays([{ day: 'Saturday', disciplines: [lesson('Libras', 'H08_00')] }])
    expect(days.at(-1)?.key).toBe('Saturday')
    expect(visibleAgendaDays([{ day: 'Saturday', disciplines: [] }])).toHaveLength(5)
  })

  it('sorts the lessons of a day by start time', () => {
    const days = visibleAgendaDays([{ day: 'Monday', disciplines: [lesson('B', 'H19_00'), lesson('A', 'H07_15')] }])
    expect(days[0]?.disciplines.map(d => d.name)).toEqual(['A', 'B'])
  })
})

describe('agenda helpers', () => {
  it('reads the hours sent by the API', () => {
    expect(agendaHourToMinutes('H07_15')).toBe(435)
    expect(formatAgendaHour('H07_15')).toBe('07:15')
  })

  it('finds the weekday of a date', () => {
    expect(agendaDayKey(new Date(2026, 11, 25))).toBe('Friday')
  })

  it('keeps one color per discipline', () => {
    const colors = agendaColors([
      { day: 'Monday', disciplines: [lesson('A', 'H08_00'), lesson('B', 'H10_00')] },
      { day: 'Tuesday', disciplines: [lesson('A', 'H08_00')] }
    ])
    expect(colors.size).toBe(2)
    expect(colors.get('A')).not.toBe(colors.get('B'))
  })
})
