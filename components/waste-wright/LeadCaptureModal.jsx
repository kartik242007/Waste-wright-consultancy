'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { SERVICES } from './servicesData'
import {
  useFormValidation, validateEmail, validatePhone, validateRequired, validateAtLeastOne,
  FieldError, fieldBorder, submitState,
} from './formValidation'
import { submitForm, SUBMIT_ERROR } from './submitForm'

function Field({ label, name, type = 'text', required = false, textarea = false, value, onChange, onBlur, error }) {
  const base = `mt-2 w-full bg-transparent border-0 border-b outline-none py-2 text-[16px] sm:text-[15px] text-bone placeholder-bone/30 transition-colors ${fieldBorder(error)}`
  return (
    <label className="block">
      <span className="font-mono2 text-[10px] tracking-[0.3em] uppercase text-bone/55 flex items-center gap-2">
        {label} {required && <span className="text-signal">*</span>}
      </span>
      {textarea ? (
        <textarea
          name={name}
          rows={3}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={`${base} resize-none`}
          placeholder="Anything that helps us prepare…"
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={!!error}
          className={base}
          placeholder=" "
        />
      )}
      <FieldError>{error}</FieldError>
    </label>
  )
}

/* One checklist row: a real checkbox for keyboard/AT, visually replaced by a
   hairline square that fills signal-green when ticked. The whole row is the
   label, so the tap target is the full width at a minimum of 44px tall. */
function ServiceCheck({ service, checked, onToggle }) {
  return (
    <label className="group flex min-h-[44px] cursor-pointer items-center gap-3 rounded-md px-2 -mx-2 py-1.5 transition-colors hover:bg-bone/[0.04]">
      <input
        type="checkbox"
        name="services"
        value={service.k}
        checked={checked}
        onChange={onToggle}
        className="peer sr-only"
      />
      {/* `peer-checked:` is a general-sibling selector, so it can style this
          span but not reach the icon inside it — hence the `[&_svg]` hop. */}
      <span
        aria-hidden
        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border border-bone/30 transition-all group-hover:border-signal/70 group-hover:shadow-[0_0_12px_-2px_rgba(74,232,160,0.55)] peer-checked:border-signal peer-checked:bg-signal/15 peer-checked:[&_svg]:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-signal/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-pine2"
      >
        <Check size={13} strokeWidth={3} className="text-signal opacity-0 transition-opacity" />
      </span>
      <span className="text-[14px] leading-[1.45] text-bone/75 transition-colors group-hover:text-bone peer-checked:text-bone">
        {service.t}
      </span>
    </label>
  )
}

// Every field in the popup is required, Phone included. Message is optional.
const validate = (v) => ({
  name:     validateRequired(v.name, 'Enter your name'),
  company:  validateRequired(v.company, 'Enter your company name'),
  phone:    validatePhone(v.phone),
  email:    validateEmail(v.email),
  services: validateAtLeastOne(v.services, 'Select at least one service'),
})

export default function LeadCaptureModal() {
  const [open, setOpen] = useState(false)
  const [data, setData] = useState({ name: '', company: '', phone: '', email: '', services: [], message: '' })
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const set = (k) => (e) => setData((d) => ({ ...d, [k]: e.target.value }))
  const { isValid, errorFor, blurHandler, markSubmitted } = useFormValidation(data, validate)

  // Toggling preserves SERVICES order regardless of click order, so the email
  // always lists the services in the same sequence as the site.
  const toggleService = (key) => () => {
    blurHandler('services')()
    setData((d) => {
      const next = d.services.includes(key)
        ? d.services.filter((s) => s !== key)
        : [...d.services, key]
      return { ...d, services: SERVICES.map((s) => s.k).filter((k) => next.includes(k)) }
    })
  }
  const servicesError = errorFor('services', { eager: true })

  useEffect(() => {
    if (typeof window === 'undefined') return
    // Triggers once per page load/refresh (not persisted across sessions) —
    // the very first scroll past ~45% of the viewport opens it, then the
    // listener detaches so it never re-opens again on the same page load.
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.45) {
        setOpen(true)
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    markSubmitted()
    if (!isValid || sending) return
    setFailed(false)
    setSending(true)
    try {
      await submitForm('briefing', data)
      setSent(true)
    } catch (err) {
      // Entered values are untouched, so nothing the user typed is lost.
      console.error('[briefing form]', err)
      setFailed(true)
    } finally {
      setSending(false)
    }
  }

  const handleOpenChange = (v) => {
    setOpen(v)
    if (!v) {
      // reset for next time modal logic is triggered manually elsewhere (not re-shown this session)
      setTimeout(() => { setSent(false) }, 300)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* The form is taller now (five checkboxes + a message box), so the
          dialog is capped at 90dvh and scrolls internally — the submit button
          stays reachable on a short phone. Radix's own open/close transition
          classes are untouched.

          `data-lenis-prevent` is essential, not cosmetic: Lenis listens for
          wheel/touch globally and drives the *page* with them, so without it a
          trackpad gesture over the dialog was being handed to the (Radix-
          locked) page behind and the dialog never moved — leaving the
          scrollbar as the only way to scroll. The attribute makes Lenis skip
          events originating inside here so the browser scrolls it natively.
          `scrollbar-none` then hides the bar itself, which is no longer the
          only affordance. */}
      <DialogContent
        data-lenis-prevent
        className="max-w-lg w-[92vw] max-h-[90dvh] overflow-y-auto overscroll-contain scrollbar-none border-none bg-transparent shadow-none p-0 rounded-2xl"
      >
        <DialogTitle className="sr-only">Request a briefing with Waste Wright Consultancy</DialogTitle>
        <div
          className="relative rounded-2xl border border-bone/15 p-8 md:p-10 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(18,42,30,0.90), rgba(10,31,22,0.82))',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* One-time entrance specular sweep */}
          <motion.span
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.18) 50%, transparent 75%)' }}
            initial={{ x: '-130%' }}
            animate={{ x: '130%' }}
            transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
          />

          <div className="relative">
            {sent ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-4">
                <div className="flex items-center gap-3 text-signal">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-signal/60">
                    <Check size={16} />
                  </span>
                  <span className="font-mono2 text-[11px] tracking-[0.3em] uppercase">Request received</span>
                </div>
                <p className="mt-4 text-[15px] text-bone/75 leading-[1.6]">
                  A Waste Wright Consultancy partner will reach you at <span className="text-bone">{data.email || 'your address'}</span> within one business day.
                </p>
              </motion.div>
            ) : (
              <>
                <div className="flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase text-signal font-mono2 mb-3">
                  <span className="inline-block w-6 h-px bg-signal" /> Before you go
                </div>
                <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-bone text-balance">
                  Tell us about you <span className="italic text-bone/50">and what you need.</span>
                </h3>
                <p className="mt-3 text-[14px] leading-[1.6] text-bone/65 max-w-md">
                  Share your details and the services you&rsquo;re looking for. Our team will reply within one business day.
                </p>

                <form onSubmit={onSubmit} noValidate className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6">
                  <div className="col-span-2 md:col-span-1"><Field label="Your name" name="name" value={data.name} onChange={set('name')} onBlur={blurHandler('name')} error={errorFor('name')} required /></div>
                  <div className="col-span-2 md:col-span-1"><Field label="Company name" name="company" value={data.company} onChange={set('company')} onBlur={blurHandler('company')} error={errorFor('company')} required /></div>
                  <div className="col-span-2 md:col-span-1"><Field label="Phone" name="phone" type="tel" value={data.phone} onChange={set('phone')} onBlur={blurHandler('phone')} error={errorFor('phone')} required /></div>
                  <div className="col-span-2 md:col-span-1"><Field label="Email" name="email" type="email" value={data.email} onChange={set('email')} onBlur={blurHandler('email')} error={errorFor('email')} required /></div>

                  {/* Multi-select: pick any number of services, at least one.
                      A fieldset so screen readers announce the group label. */}
                  <fieldset className="col-span-2 min-w-0 border-0 p-0 m-0">
                    {/* block, not flex — keeps the asterisk beside the text
                        when this long label wraps on a narrow screen */}
                    <legend className="font-mono2 text-[10px] leading-[1.6] tracking-[0.3em] uppercase text-bone/55 block mb-3 p-0">
                      Which services do you need? <span className="text-signal">*</span>
                    </legend>
                    <div className="flex flex-col gap-0.5">
                      {SERVICES.map((s) => (
                        <ServiceCheck
                          key={s.n}
                          service={s}
                          checked={data.services.includes(s.k)}
                          onToggle={toggleService(s.k)}
                        />
                      ))}
                    </div>
                    <FieldError>{servicesError}</FieldError>
                  </fieldset>

                  <div className="col-span-2 min-w-0">
                    <Field label="Tell us more about your requirement" name="message" value={data.message} onChange={set('message')} textarea />
                  </div>

                  {failed && (
                    <div className="col-span-2 -mb-2">
                      <p role="alert" className="font-mono2 text-[10px] leading-[1.5] tracking-[0.12em] uppercase text-rust">
                        {SUBMIT_ERROR}
                      </p>
                    </div>
                  )}
                  <div className="col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={!isValid || sending}
                      aria-busy={sending}
                      className={`btn-liquid magnetic w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-signal text-pine2 font-medium text-[14px] transition-shadow ${submitState(isValid && !sending)}`}
                    >
                      {sending ? 'Sending…' : 'Submit'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
