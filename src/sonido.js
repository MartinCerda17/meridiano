// Música de ambiente y voz de las historias. El módulo de src/comun es el mismo en todas las salas del museo.
import { sonido as museum } from './comun/sonido.js'
import { VOCES } from './voces.js'
export const sound = (onChange, onFail) =>
  museum({ tema: 'mundo', lista: VOCES, dato: 'data-do', clase: 'hxAction', cambia: onChange, falla: onFail })
