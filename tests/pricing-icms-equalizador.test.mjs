import assert from 'node:assert/strict'
import { test } from 'node:test'
import { register } from 'node:module'
import { pathToFileURL } from 'node:url'

// Resolve os imports "@/..." de src/services/pricing.ts para o teste em Node.
register('./hooks/resolution-hooks.mjs', import.meta.url)

const { calculateJucaPricing } = await import('../src/services/pricing.ts')

// Mínimo de encargos para o cálculo ser possível (encargos < 100 e margem < 100).
const baseInput = {
  custoProduto: 124,
  moeda: 'BRL',
  frete: 0,
  custoAdicional1: 0,
  custoAdicional2: 0,
  substTributariaPct: 0,
  custoFixoRateado: 0,
  custoFixoPct: 10,
  despesaFixaPct: 10,
  taxaCartaoPct: 2,
  icmsPct: 4,
  impostoSaidaPct: 4,
  comissaoPct: 2,
  ipiPct: 0,
  lucratividadePct: 25,
}

test('ICMS Equalizador 5% sobre custo 124 → Custo Interno 130,20', () => {
  const res = calculateJucaPricing({ ...baseInput, icmsEqualizadorPct: 5 })
  assert.equal(res.custoAquisicao, 124)
  assert.equal(res.custoInterno, 130.2)
  assert.equal(res.fatias.icmsEqualizador.valor, 6.2)
  // O custo interno entra como base das divisões (custo direto total)
  assert.equal(res.custoDiretoTotal, 130.2)
  assert.equal(res.custoBaseComRateio, 130.2)
})

test('ICMS Equalizador 0 → resultado idêntico ao sem o campo (multiplicador neutro)', () => {
  const semCampo = calculateJucaPricing(baseInput) // sem informar icmsEqualizadorPct
  const comZero = calculateJucaPricing({ ...baseInput, icmsEqualizadorPct: 0 })
  assert.deepEqual(comZero, semCampo)
  assert.equal(comZero.custoInterno, 124)
  assert.equal(comZero.fatias.icmsEqualizador.valor, 0)
  // Preço idêntico ao cálculo sem ICMS Equalizador
  assert.equal(comZero.salePrice, semCampo.salePrice)
})

test('ICMS Equalizador 5,5% (decimal) aceito — respeita step 0.01', () => {
  const res = calculateJucaPricing({ ...baseInput, icmsEqualizadorPct: 5.5 })
  assert.equal(res.custoInterno, 130.82) // 124 × 1,055
})

test('Fórmula das 2 divisões permanece intacta (base = Custo Interno + rateio)', () => {
  const res = calculateJucaPricing({ ...baseInput, icmsEqualizadorPct: 5 })
  const encargos = 10 + 10 + (2 + 4 + 4 + 2 + 0) // fixo + fixa + variáveis = 32%
  const custoBaseFinalEsperado = Math.round((130.2 / (1 - encargos / 100)) * 100) / 100
  const precoEsperado =
    Math.round((custoBaseFinalEsperado / (1 - 25 / 100)) * 100) / 100
  assert.equal(res.custoBaseFinal, custoBaseFinalEsperado)
  assert.equal(res.salePrice, precoEsperado)
})
