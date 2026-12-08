import { es } from "@/lib/i18n/es";
import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { menuPosition } from '@/lib/menuPosition'
import { useCurrentRole } from '@/lib/currentRole'
import { Button } from "@/components/ui/button";

export default function OverflowMenu({
  quote,
  onPreviewPDF,
  onDownloadPDF,
  onGenerateConduce,
  onDuplicate,
  onEdit,
  onDelete,
  onApprove,
  onReject,
  onConvertToInvoice,
  onOpenPhases,
  canManage = true,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const { isAdmin } = useCurrentRole()

  // The panel is portaled to <body>, so it is not clipped by the table's scroll box
  // and not trapped in a sticky cell's stacking context. Clicks inside it count as inside.
  useEffect(() => {
    function handleClickOutside(event) {
      const t = event.target
      if (triggerRef.current && triggerRef.current.contains(t)) return
      if (panelRef.current && panelRef.current.contains(t)) return
      setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Place the panel from the trigger's current rect. Runs before paint on open,
  // and again on scroll or resize so the panel follows its trigger.
  const placePanel = useCallback(() => {
    if (!triggerRef.current || !panelRef.current) return
    const r = triggerRef.current.getBoundingClientRect()
    setPos(
      menuPosition({
        trigger: { top: r.top, bottom: r.bottom, left: r.left, right: r.right },
        menuWidth: panelRef.current.offsetWidth,
        menuHeight: panelRef.current.offsetHeight,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      })
    )
  }, [])

  useLayoutEffect(() => {
    if (isOpen) placePanel()
  }, [isOpen, placePanel])

  useEffect(() => {
    if (!isOpen) return
    window.addEventListener('scroll', placePanel, true)
    window.addEventListener('resize', placePanel)
    return () => {
      window.removeEventListener('scroll', placePanel, true)
      window.removeEventListener('resize', placePanel)
    }
  }, [isOpen, placePanel])

  return (
    <div className='relative' ref={triggerRef}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant='ghost' size='icon'
        aria-label={es.cot.masAcciones}
      >
        <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 20 20'>
          <path d='M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z' />
        </svg>
      </Button>

      {isOpen && createPortal(
        <div
          ref={panelRef}
          className='fixed w-56 bg-surface rounded-lg shadow-card border z-50'
          style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0, visibility: 'hidden' }}
        >
          <div className='py-1'>
            <button
              onClick={() => {
                onPreviewPDF()
                setIsOpen(false)
              }}
              className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
            >
              <span>{es.cot.vistaPrevia}</span>
            </button>

            <button
              onClick={() => {
                onDownloadPDF()
                setIsOpen(false)
              }}
              className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
            >
              <span>{es.cot.descargarPdf}</span>
            </button>

            {/* Mirrors the backend matrix: approve from Final or Sent; reject from Final, Sent or Approved (no invoice). */}
            {canManage && (quote.status === 'Final' || quote.status === 'Sent') && (
              <button
                onClick={() => {
                  onApprove()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2 text-emerald-700'
              >
                <span>{es.cot.aprobar}</span>
              </button>
            )}

            {canManage && onReject && ['Final', 'Sent', 'Approved'].includes(quote.status) && !quote.has_invoice && (
              <button
                onClick={() => {
                  onReject()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2 text-red-600'
              >
                <span>{es.cot.rechazar}</span>
              </button>
            )}

            {canManage && quote.status === 'Approved' && !quote.has_invoice && (
              <button
                onClick={() => {
                  onConvertToInvoice()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2 text-accent-strong'
              >
                <span>{es.cot.convertir}</span>
              </button>
            )}

            {onOpenPhases && canManage && (quote.status === 'Approved' || quote.status === 'Invoiced') && (
              <button
                onClick={() => {
                  onOpenPhases()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
              >
                <span>{es.facturacion.fases.abrir}</span>
              </button>
            )}

            {quote.has_invoice && (
              <button
                onClick={() => {
                  onGenerateConduce()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
              >
                <span>{es.cot.generarConduce}</span>
              </button>
            )}

            <hr className='my-1' />

            <button
              onClick={() => {
                onDuplicate()
                setIsOpen(false)
              }}
              className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
            >
              <span>{es.cot.duplicar}</span>
            </button>

            {quote.status === 'Draft' && (
              <button
                onClick={() => {
                  onEdit()
                  setIsOpen(false)
                }}
                className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2'
              >
                <span>{es.cot.editar}</span>
              </button>
            )}

            {/* Only Draft or Rejected quotes without an invoice can be deleted (backend rule). */}
            {isAdmin && (quote.status === 'Draft' || quote.status === 'Rejected') && !quote.has_invoice && (
              <>
                <hr className='my-1' />

                <button
                  onClick={() => {
                    onDelete()
                    setIsOpen(false)
                  }}
                  className='w-full text-left px-4 py-2 min-h-11 md:min-h-0 hover:bg-canvas flex items-center gap-2 text-red-600'
                >
                  <span>{es.cot.eliminar}</span>
                </button>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
