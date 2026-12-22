'use client'

import {
    animate,
    useMotionValue,
    useMotionValueEvent,
    useSpring,
    useTransform,
    type AnimationPlaybackControls,
    type Transition,
} from 'motion/react'
import { useEffect, useRef, useState, type ComponentProps, type PointerEvent, type RefObject } from 'react'

export type PromptEffort = {
    id: string
    label: string
    color?: string
}

type RGB = [number, number, number]

export const DEFAULT_EFFORTS: PromptEffort[] = [
    { id: 'quick', label: 'Quick' },
    { id: 'think', label: 'Think', color: '#F5A524' },
    { id: 'deep', label: 'Think deeply', color: '#F2552C' },
]

export const NEUTRAL: RGB = [134, 133, 147]
// a press shorter than this is a tap, so it sends at the first effort
const HOLD_DELAY = 180
const LEVEL_MS = 650
const SETTLE: Transition = { type: 'spring', duration: 0.7, bounce: 0 }
const INSTANT: Transition = { duration: 0 }

// a release this far outside the button still counts, since the button shrinks while charging
const SLOP = 8

export const toRgb = (color: string | undefined): RGB => {
    const hex = color?.trim().replace(/^#/, '') ?? ''
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
    if (!/^[0-9a-f]{6}$/i.test(full)) {
        return NEUTRAL
    }
    const n = Number.parseInt(full, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export const rgba = ([r, g, b]: RGB, alpha: number) => `rgba(${r}, ${g}, ${b}, ${alpha})`

type InputHandlers = Pick<ComponentProps<'textarea'>, 'onKeyDown' | 'onKeyUp' | 'onBlur'>

type PromptEffortOptions = {
    efforts: PromptEffort[]
    iconRef: RefObject<HTMLSpanElement | null>
    canSend: boolean
    streaming: boolean
    voice: boolean
    reduced: boolean
    submit: (effort: PromptEffort) => void
    inputProps?: InputHandlers
    onStop?: () => void
    onVoice?: () => void
}

export function usePromptEffort({
    efforts, iconRef, canSend, streaming, voice, reduced, submit, inputProps, onStop, onVoice,
}: PromptEffortOptions) {
    const top = efforts.length - 1
    const stops = efforts.map((effort) => toRgb(effort.color))
    const press = useRef<'key' | 'pointer' | null>(null)
    const holdTimer = useRef<number | undefined>(undefined)
    const charge = useRef<AnimationPlaybackControls | null>(null)
    const levelRef = useRef(0)
    const stopPress = useRef(false)
    const pointered = useRef(false)
    const unlisten = useRef<(() => void) | null>(null)

    const [charging, setCharging] = useState(false)
    const [level, setLevel] = useState(0)

    const progress = useMotionValue(0)
    // steps per level rather than blending, so the button never shows a color the label hasn't reached
    const tint = useMotionValue(rgba(stops[0], 1))
    const squeeze = useSpring(useTransform(progress, [0, top || 1], [1, 0.92]), { stiffness: 300, damping: 30 })
    const surface = useTransform(progress, (p) => {
        const t = top ? Math.min(Math.max(p / top, 0), 1) : 0
        return `${(1 - t) * 100}%`
    })
    const liquid = useTransform(progress, (p) => (p > 0.01 ? 1 : 0))

    useMotionValueEvent(progress, 'change', (p) => {
        const next = Math.max(0, Math.min(Math.floor(p + 0.001), top))
        if (next === levelRef.current) {
            return
        }
        if (next > levelRef.current && press.current && !reduced) {
            if (iconRef.current) {
                animate(iconRef.current, { scale: [1, 1.12, 1] }, { duration: 0.45, ease: 'easeInOut' })
            }
            navigator.vibrate?.(8)
        }
        if (next > levelRef.current) {
            animate(tint, rgba(stops[next], 1), reduced ? INSTANT : { duration: 0.35, ease: 'easeOut' })
        }
        levelRef.current = next
        setLevel(next)
    })

    useEffect(
        () => () => {
            window.clearTimeout(holdTimer.current)
            charge.current?.stop()
            unlisten.current?.()
        },
        [],
    )

    const begin = (source: 'key' | 'pointer') => {
        if (!canSend || press.current) {
            return
        }
        press.current = source
        // window-wide, so escape cancels a mouse hold even when the textarea isn't focused
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault()
                cancel()
            }
        }
        window.addEventListener('keydown', onKey)
        window.addEventListener('blur', cancel)
        unlisten.current = () => {
            window.removeEventListener('keydown', onKey)
            window.removeEventListener('blur', cancel)
        }
        // a press during the drain after escape would otherwise start from, and tap-send at, the leftover level
        progress.jump(0)
        levelRef.current = 0
        setLevel(0)
        tint.set(rgba(stops[0], 1))
        if (!top) {
            return
        }
        holdTimer.current = window.setTimeout(() => {
            setCharging(true)
            charge.current = animate(progress, top, { duration: (top * LEVEL_MS) / 1000, ease: 'linear' })
        }, HOLD_DELAY)
    }

    const settle = () => {
        press.current = null
        unlisten.current?.()
        unlisten.current = null
        window.clearTimeout(holdTimer.current)
        charge.current?.stop()
        setCharging(false)
        animate(progress, 0, reduced ? INSTANT : SETTLE)
    }

    const release = () => {
        if (!press.current) {
            return
        }
        const effort = efforts[Math.min(levelRef.current, top)]
        settle()
        submit(effort)
    }

    const cancel = () => {
        if (press.current) {
            settle()
        }
    }

    const inputHandlers: InputHandlers = {
        onKeyDown(event) {
            inputProps?.onKeyDown?.(event)
            if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            if (!event.repeat) begin('key')
        },
        onKeyUp(event) {
            inputProps?.onKeyUp?.(event)
            if (event.key === 'Enter' && press.current === 'key') release()
        },
        onBlur(event) {
            inputProps?.onBlur?.(event)
            if (press.current === 'key') cancel()
        },
    }

    const buttonHandlers = {
        onPointerDown(event: PointerEvent<HTMLButtonElement>) {
            if (event.button !== 0 || !event.isPrimary) return
            pointered.current = !voice
            stopPress.current = streaming
            if (voice || streaming) return
            event.currentTarget.setPointerCapture(event.pointerId)
            begin('pointer')
        },
        onPointerUp(event: PointerEvent<HTMLButtonElement>) {
            if (press.current !== 'pointer') return
            const box = event.currentTarget.getBoundingClientRect()
            const inside =
                event.clientX >= box.left - SLOP &&
                event.clientX <= box.right + SLOP &&
                event.clientY >= box.top - SLOP &&
                event.clientY <= box.bottom + SLOP
            if (inside) release()
            else cancel()
        },
        onPointerCancel() {
            pointered.current = false
            if (press.current === 'pointer') cancel()
        },
        onLostPointerCapture() {
            if (press.current === 'pointer') cancel()
        },
        onKeyDown() {
            pointered.current = false
        },
        onClick() {
            const fromPointer = pointered.current
            pointered.current = false
            if (!fromPointer) {
                if (voice) onVoice?.()
                else if (streaming) onStop?.()
                else submit(efforts[0])
            } else if (stopPress.current && streaming) {
                // a send can switch to streaming before the matching click arrives
                stopPress.current = false
                onStop?.()
            }
        },
    }

    return {
        inputHandlers, buttonHandlers, charging, level, top, tint, squeeze, surface, liquid,
        effort: efforts[Math.min(level, top)],
    }
}
