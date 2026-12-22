'use client'

import {
    AnimatePresence,
    animate,
    motion,
    useReducedMotion,
    type Transition,
    type Variants,
} from 'motion/react'
import React, { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'

import { DEFAULT_EFFORTS, NEUTRAL, rgba, toRgb, usePromptEffort, type PromptEffort } from '@/lib/use-prompt-effort'
import { cn } from '@/lib/utils'

export type { PromptEffort } from '@/lib/use-prompt-effort'

export type PromptBoxStatus = 'idle' | 'streaming'

export type PromptBoxLabels = {
    send: string
    stop: string
    voice?: string
}

const DEFAULT_LABELS: PromptBoxLabels = {
    send: 'Send, hold to think harder',
    stop: 'Stop',
    voice: 'Record voice',
}

const LINE = 24
const MAX_HEIGHT = 192
const PLACEHOLDER_MS = 3200
// past this many words the text fades as one block instead of flying word by word
const MAX_WORDS = 80

const SWAP: Transition = { type: 'spring', duration: 0.45, bounce: 0.15 }
const GROW: Transition = { type: 'spring', duration: 0.4, bounce: 0.1 }
const INSTANT: Transition = { duration: 0 }
const LIFT = [0.32, 0.72, 0, 1] as const
// the words rise toward the thread above the box, where the sent message lands
const RISE = 32

const swapVariants: Variants = {
    enter: { y: 6, opacity: 0, filter: 'blur(4px)' },
    center: { y: 0, opacity: 1, filter: 'blur(0px)' },
    exit: { y: -6, opacity: 0, filter: 'blur(4px)' },
}

const iconVariants: Variants = {
    enter: { scale: 0.4, opacity: 0, filter: 'blur(4px)' },
    center: { scale: 1, opacity: 1, filter: 'blur(0px)' },
    exit: { scale: 0.4, opacity: 0, filter: 'blur(4px)' },
}

export type PromptBoxProps = Omit<React.ComponentProps<'div'>, 'onSubmit' | 'children' | 'defaultValue'> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    onSubmit?: (prompt: string, effort: PromptEffort) => void
    status?: PromptBoxStatus
    onStop?: () => void
    efforts?: PromptEffort[]
    placeholder?: string | string[]
    hint?: React.ReactNode
    attachments?: React.ReactNode
    onVoice?: () => void
    actions?: React.ReactNode
    disabled?: boolean
    inputRef?: React.Ref<HTMLTextAreaElement>
    inputProps?: Omit<React.ComponentProps<'textarea'>, 'ref' | 'value' | 'defaultValue' | 'onChange' | 'disabled' | 'rows'>
    labels?: Partial<PromptBoxLabels>
}

type Ghost = { id: number; text: string; scroll: number; width: number; height: number }

function usePlaceholderIndex(rotating: boolean) {
    const [index, setIndex] = useState(0)
    useEffect(() => {
        if (!rotating) return
        const id = window.setInterval(() => {
            if (!document.hidden) setIndex((current) => current + 1)
        }, PLACEHOLDER_MS)
        return () => window.clearInterval(id)
    }, [rotating])
    return index
}

function PromptBox({
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onSubmit,
    status = 'idle',
    onStop,
    efforts: effortsProp = DEFAULT_EFFORTS,
    placeholder = 'Ask anything',
    hint = 'Hold to think harder',
    actions,
    attachments,
    onVoice,
    disabled = false,
    inputRef,
    inputProps,
    labels: labelsProp,
    className,
    ...props
}: PromptBoxProps) {
    const reduced = !!useReducedMotion()
    const labels = { ...DEFAULT_LABELS, ...labelsProp }
    const efforts = effortsProp.length ? effortsProp : DEFAULT_EFFORTS
    const placeholders = Array.isArray(placeholder) ? (placeholder.length ? placeholder : ['']) : [placeholder]

    const [inner, setInner] = useState(defaultValue)
    const value = valueProp ?? inner
    const streaming = status === 'streaming'
    const canSend = !disabled && !streaming && value.trim().length > 0

    const fieldRef = useRef<HTMLDivElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const ghostRef = useRef<HTMLDivElement>(null)
    const iconRef = useRef<HTMLSpanElement>(null)
    const ghostCount = useRef(0)
    const [ghost, setGhost] = useState<Ghost | null>(null)
    const [sent, setSent] = useState(NEUTRAL)
    const placeholderIndex = usePlaceholderIndex(placeholders.length > 1 && !value && !reduced)
    const [fieldWidth, setFieldWidth] = useState(0)

    const setValue = (next: string) => {
        if (valueProp === undefined) {
            setInner(next)
        }
        onValueChange?.(next)
    }

    // the height stays put while words rise out, so the box doesn't shrink under them
    useLayoutEffect(() => {
        const el = textareaRef.current
        const field = fieldRef.current
        if (!el || !field || ghost) {
            return
        }
        el.style.height = '0px'
        const next = Math.min(Math.max(el.scrollHeight, LINE), MAX_HEIGHT)
        el.style.height = `${next}px`
        animate(field, { height: next }, reduced ? INSTANT : GROW)
    }, [value, ghost, fieldWidth, reduced])

    useEffect(() => {
        const field = fieldRef.current
        if (!field) {
            return
        }
        const observer = new ResizeObserver(() => setFieldWidth(field.offsetWidth))
        observer.observe(field)
        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        const layer = ghostRef.current
        if (!ghost || !layer) {
            return
        }
        let cancelled = false
        const view = layer.getBoundingClientRect()
        const words = Array.from(layer.querySelectorAll<HTMLElement>('[data-word]')).filter((word) => {
            const box = word.getBoundingClientRect()
            const seen = box.bottom > view.top + RISE && box.top < view.bottom
            if (!seen) {
                word.style.visibility = 'hidden'
            }
            return seen
        })
        // the whole flight stays under half a second however long the prompt is
        const step = Math.min(0.03, 0.3 / Math.max(words.length, 1))
        const flights = words.length
            ? words.map((word, i) =>
                  animate(
                      word,
                      { y: -RISE, opacity: 0, filter: 'blur(4px)' },
                      { duration: 0.4, delay: i * step, ease: LIFT },
                  ),
              )
            : [animate(layer.firstElementChild ?? layer, { y: -8, opacity: 0, filter: 'blur(4px)' }, { duration: 0.35, ease: LIFT })]

        Promise.all(flights).then(() => {
            if (cancelled) {
                return
            }
            setGhost(null)
            if (iconRef.current) {
                animate(iconRef.current, { scale: [1, 1.25, 1] }, { duration: 0.35, ease: 'easeOut' })
            }
        })
        return () => {
            cancelled = true
            flights.forEach((flight) => flight.stop())
        }
    }, [ghost])

    const submit = (effort: PromptEffort) => {
        const prompt = value.trim()
        if (!prompt || disabled || streaming) {
            return
        }
        if (!reduced) {
            ghostCount.current += 1
            const el = textareaRef.current
            setGhost({
                id: ghostCount.current,
                text: value,
                scroll: el?.scrollTop ?? 0,
                width: el?.clientWidth ?? 0,
                height: fieldRef.current?.offsetHeight ?? LINE,
            })
        }
        setSent(toRgb(effort.color))
        setValue('')
        onSubmit?.(prompt, effort)
    }

    useImperativeHandle(inputRef, () => textareaRef.current as HTMLTextAreaElement, [])

    const tokens = ghost?.text.split(/(\s+)/) ?? []
    const flyWords = tokens.filter((token) => token.trim()).length <= MAX_WORDS
    const voice = !streaming && !value.trim() && !!onVoice
    const ready = !disabled && (canSend || streaming || voice)
    const { inputHandlers, buttonHandlers, effort, charging, level, top, tint, squeeze, surface, liquid } = usePromptEffort({
        efforts, iconRef, canSend, streaming, voice, reduced, submit, inputProps, onStop, onVoice,
    })

    return (
        <div
            data-slot="prompt-box"
            data-status={status}
            data-charging={charging || undefined}
            data-disabled={disabled || undefined}
            className={cn(
                'relative flex w-[560px] max-w-full flex-col rounded-[24px] border border-black/[0.08] bg-white font-[family-name:var(--font-open-runde,ui-rounded),ui-rounded,system-ui,sans-serif] text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#0f0f0f] dark:text-white',
                disabled && 'opacity-60',
                className,
            )}
            {...props}
        >
            <AnimatePresence initial={false}>
                {attachments && (
                    <motion.div
                        data-slot="prompt-box-attachments"
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={reduced ? INSTANT : GROW}
                    >
                        <div className="flex max-h-36 flex-wrap items-center gap-2 overflow-y-auto px-4 pt-4">
                            {attachments}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="relative px-4 pt-4">
                <motion.div ref={fieldRef} className="relative overflow-hidden" style={{ height: LINE }}>
                    <AnimatePresence initial={false}>
                        {!value && (
                            <motion.span
                                key="placeholder"
                                aria-hidden
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, transition: INSTANT }}
                                transition={reduced ? INSTANT : { duration: 0.2, delay: ghost ? 0.25 : 0 }}
                                className="pointer-events-none absolute inset-x-0 top-0 grid text-[15px] leading-6 text-[#868593]"
                            >
                                <AnimatePresence initial={false} mode="popLayout">
                                    <motion.span
                                        key={placeholderIndex % placeholders.length}
                                        variants={swapVariants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={reduced ? INSTANT : SWAP}
                                        className="truncate"
                                    >
                                        {placeholders[placeholderIndex % placeholders.length]}
                                    </motion.span>
                                </AnimatePresence>
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <textarea
                        aria-label={placeholders[0]}
                        {...inputProps}
                        ref={textareaRef}
                        data-slot="prompt-box-input"
                        rows={1}
                        value={value}
                        disabled={disabled}
                        onChange={(event) => setValue(event.target.value)}
                        {...inputHandlers}
                        style={{ ...inputProps?.style, height: LINE }}
                        className={cn(
                            'relative block w-full resize-none break-words bg-transparent text-[15px] leading-6 outline-none [scrollbar-width:thin] disabled:cursor-not-allowed',
                            inputProps?.className,
                        )}
                    />
                </motion.div>

                {ghost && (
                    // clipped to what the textarea showed, plus headroom above for the rise
                    <div
                        key={ghost.id}
                        ref={ghostRef}
                        aria-hidden
                        className="pointer-events-none absolute inset-x-4 z-10 overflow-hidden"
                        style={{
                            top: 16 - (flyWords ? RISE : 0),
                            height: ghost.height + (flyWords ? RISE : 0),
                            paddingTop: flyWords ? RISE : 0,
                        }}
                    >
                        <div
                            className="whitespace-pre-wrap break-words text-[15px] leading-6"
                            style={{ marginTop: -ghost.scroll, width: ghost.width || undefined }}
                        >
                            {flyWords
                                ? tokens.map((token, i) =>
                                      token.trim() ? (
                                          <span key={i} data-word className="inline-block">
                                              {token}
                                          </span>
                                      ) : (
                                          token
                                      ),
                                  )
                                : ghost.text}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 px-3 pt-3 pb-3">
                <div data-slot="prompt-box-actions" className="flex min-w-0 flex-1 items-center gap-1">
                    {actions}
                </div>

                {/* only the effort is announced; the hint repeats the button's label and would speak on every first keystroke */}
                <span aria-live="polite" className="sr-only">
                    {charging ? effort.label : ''}
                </span>
                <span aria-hidden className="relative grid text-[13px] font-medium whitespace-nowrap">
                    {/* the span collapses once its only child pops out, so a left anchor would fling the exit over the button */}
                    <AnimatePresence initial={false} mode="popLayout" anchorX="right">
                        {charging ? (
                            <motion.span
                                key="effort"
                                variants={swapVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={reduced ? INSTANT : SWAP}
                                data-slot="prompt-box-effort"
                                className="flex items-center gap-2 text-black/75 dark:text-white/80"
                            >
                                <span
                                    aria-hidden
                                    className="flex h-3 items-end gap-[2px] transition-colors duration-300"
                                    style={{ color: effort.color ?? rgba(NEUTRAL, 1) }}
                                >
                                    {efforts.map((item, i) => (
                                        <motion.span
                                            key={item.id}
                                            className="w-[3px] origin-bottom rounded-full bg-current"
                                            style={{ height: 5 + (7 * i) / Math.max(top, 1) }}
                                            initial={false}
                                            animate={i <= level ? { opacity: 1, scaleY: 1 } : { opacity: 0.2, scaleY: 0.7 }}
                                            transition={reduced ? INSTANT : SWAP}
                                        />
                                    ))}
                                </span>
                                <span className="grid">
                                    <AnimatePresence initial={false} mode="popLayout">
                                        <motion.span
                                            key={effort.id}
                                            variants={swapVariants}
                                            initial="enter"
                                            animate="center"
                                            exit="exit"
                                            transition={reduced ? INSTANT : SWAP}
                                        >
                                            {effort.label}
                                        </motion.span>
                                    </AnimatePresence>
                                </span>
                            </motion.span>
                        ) : (
                            hint &&
                            canSend &&
                            top > 0 && (
                                <motion.span
                                    key="hint"
                                    variants={swapVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={reduced ? INSTANT : SWAP}
                                    className="text-[#868593]/70"
                                >
                                    {hint}
                                </motion.span>
                            )
                        )}
                    </AnimatePresence>
                </span>

                <div className="relative flex size-9 shrink-0 items-center justify-center">
                    <AnimatePresence>
                        {streaming && (
                            <motion.span
                                key="spinner"
                                aria-hidden
                                className="pointer-events-none absolute -inset-[3px] rounded-full"
                                style={{
                                    background: `conic-gradient(from 0deg, ${rgba(sent, 0)} 0%, ${rgba(sent, 0)} 35%, ${rgba(sent, 1)} 100%)`,
                                    mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                                    WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                                }}
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={reduced ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, rotate: 360 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{
                                    opacity: { duration: 0.3 },
                                    scale: SWAP,
                                    rotate: { duration: 1.1, ease: 'linear', repeat: Infinity },
                                }}
                            />
                        )}
                    </AnimatePresence>

                    <motion.button
                        type="button"
                        data-slot="prompt-box-button"
                        disabled={!ready}
                        aria-label={streaming ? labels.stop : voice ? labels.voice : labels.send}
                        style={{ scale: reduced ? 1 : squeeze }}
                        // keeps focus in the textarea, so a press doesn't blur it and drop the charge
                        onMouseDown={(event) => event.preventDefault()}
                        onContextMenu={(event) => event.preventDefault()}
                        {...buttonHandlers}
                        className={cn(
                            'relative flex size-9 touch-none items-center justify-center overflow-hidden rounded-full transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-black/20 dark:focus-visible:ring-white/30',
                            ready
                                ? 'cursor-pointer bg-black text-white dark:bg-white dark:text-black'
                                : 'cursor-default bg-black/[0.06] text-[#868593] dark:bg-white/[0.08]',
                        )}
                    >
                        <motion.span
                            aria-hidden
                            className="pointer-events-none absolute inset-0"
                            style={{ y: surface, opacity: liquid, backgroundColor: tint, color: tint }}
                        >
                            <motion.svg
                                viewBox="0 0 72 6"
                                className="absolute -top-[5px] left-0 h-1.5 w-[72px]"
                                animate={charging && !reduced ? { x: [0, -36] } : { x: 0 }}
                                transition={charging && !reduced ? { duration: 1.6, ease: 'linear', repeat: Infinity } : INSTANT}
                            >
                                <path
                                    d="M0 3 Q4.5 0.5 9 3 T18 3 T27 3 T36 3 T45 3 T54 3 T63 3 T72 3 V6 H0 Z"
                                    fill="currentColor"
                                />
                            </motion.svg>
                        </motion.span>
                        <motion.span
                            ref={iconRef}
                            // stays dark until the fill reaches it, or it vanishes on the white dark-mode button
                            className={cn('relative grid size-[18px] place-items-center transition-colors duration-200', charging && level > 0 && 'text-white')}
                        >
                            {/* both icons share one cell; popLayout mismeasures svgs and drops the square low */}
                            <AnimatePresence initial={false}>
                                <motion.svg
                                    key={streaming ? 'stop' : voice ? 'voice' : 'send'}
                                    viewBox="0 0 24 24"
                                    width={18}
                                    height={18}
                                    className="col-start-1 row-start-1 block"
                                    variants={iconVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={reduced ? INSTANT : SWAP}
                                >
                                    {streaming ? (
                                        <motion.rect
                                            x={7}
                                            y={7}
                                            width={10}
                                            height={10}
                                            rx={2.5}
                                            fill="currentColor"
                                            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                                            animate={reduced ? undefined : { scale: [1, 0.8, 1] }}
                                            transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity }}
                                        />
                                    ) : voice ? (
                                        <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                                            <rect x="9" y="2" width="6" height="12" rx="3" />
                                            <path d="M5 10a7 7 0 0014 0M12 17v5M9 22h6" />
                                        </g>
                                    ) : (
                                        <path
                                            d="M12 19V5M5.5 11.5L12 5l6.5 6.5"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth={2.25}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    )}
                                </motion.svg>
                            </AnimatePresence>
                        </motion.span>
                    </motion.button>
                </div>
            </div>
        </div>
    )
}

export { PromptBox }
export default PromptBox
