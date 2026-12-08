import { afterEach, expect, test, vi } from 'vitest'
import { pedirCamara } from './camara'

function conGetUserMedia(fn: () => Promise<MediaStream>) {
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: fn }, configurable: true })
}

afterEach(() => vi.restoreAllMocks())

test('permiso negado da motivo permiso', async () => {
  conGetUserMedia(() => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })))
  expect(await pedirCamara()).toEqual({ ok: false, motivo: 'permiso' })
})

test('sin cámara da motivo sin_camara', async () => {
  conGetUserMedia(() => Promise.reject(Object.assign(new Error('x'), { name: 'NotFoundError' })))
  expect(await pedirCamara()).toEqual({ ok: false, motivo: 'sin_camara' })
})

test('sin mediaDevices (navegador dentro de otra app) da navegador', async () => {
  Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true })
  expect(await pedirCamara()).toEqual({ ok: false, motivo: 'navegador' })
})
