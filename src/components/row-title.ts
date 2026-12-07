'use client'
import { createContext } from 'react'

/**
 * The id of the name of the row a control sits in. "Add to this day" and "Change day" read the same on every row, so
 * each is described by its row's name for a screen reader moving from button to button.
 */
export const RowTitle = createContext<string | undefined>(undefined)
