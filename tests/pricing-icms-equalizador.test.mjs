// Teste de validação centavo a centavo — alinhamento Precificação com DSoft ERP
// Caso de validação do Rafael (Parte 2):
//   custo 124,00; ICMS Equalizador 5% → Custo Interno 130,20; custo fixo 26,30%;
//   comissão 2%; imposto saída 7,5%; taxa cartão 10%; margem 43%.
//   Esperado (DSoft): encargos à vista 35,80% → CBF 202,8037 → À Vista 355,80,
//   A Prazo 391,38, Financeiro 9,9992%.
import { calculateJucaPricing } from '../src/services/pricing.ts'

const close = (a, b, eps = 0.01) => Math.abs(a - b) < eps
let failed = 0
const check = (name, cond, extra = '') => {
  if (cond) {
    console.log(`  ok  ${name} ${extra}`)
  } else {
    console.error(`FAIL  ${name} ${extra}`)
    failed++
  }
}

const res = calculateJucaPricing({
  custoProduto: 124,
  frete: 0,
  custoAdicional1: 0,
  custoAdicional2: 0,
  despesaFixaPct: 0,
  custosVariaveisPct: 0,
  custoFixoPct: 26.3,
  comissaoPct: 2,
  ipiPct: 0,
  impostoSaidaPct: 7.5,
  substTributariaPct: 0,
  taxaCartaoPct: 10,
  icmsEqualizadorPct: 5,
  lucratividadePct: 43,
})

console.log('== Caso DSoft: 124 / ICMS 5% / fixo 26,3 / com 2 / imp 7,5 / cartão 10 / margem 43 ==')
check('isPossible', res.isPossible)
check('custoInterno 130,20', close(res.custoInterno, 130.2), `=${res.custoInterno}`)
check('encargos à vista 35,80%', close(res.encargosVistaPct, 35.8, 0.001), `=${res.encargosVistaPct}`)
check('custoBaseFinalVista 202,8037', close(res.custoBaseFinalVista, 202.8037, 0.001), `=${res.custoBaseFinalVista}`)
check('Preço à Vista (salePrice) 355,80', close(res.salePrice, 355.8), `=${res.salePrice}`)
check('Preço a Prazo 391,38', close(res.precoAPrazo, 391.38), `=${res.precoAPrazo}`)
check(
  'Financeiro % 9,9992',
  close(res.financeiroPrazoPct ?? 0, 9.9992, 0.001),
  `=${res.financeiroPrazoPct}`,
)
check(
  'fatias fecham 100% (à vista)',
  close(
    res.fatias.custoDireto.pct +
      (res.fatias.substTributaria?.pct ?? 0) +
      res.fatias.custoFixoRateado.pct +
      res.fatias.custoFixo.pct +
      res.fatias.despesaFixa.pct +
      res.fatias.custosVariaveis.pct +
      res.fatias.lucro.pct,
    100,
    0.3,
  ),
)
check(
  'fatias.valor soma = salePrice',
  close(
    res.fatias.custoDireto.valor +
      res.fatias.custoFixoRateado.valor +
      res.fatias.custoFixo.valor +
      res.fatias.despesaFixa.valor +
      res.fatias.custosVariaveis.valor +
      res.fatias.lucro.valor,
    res.salePrice,
    0.05,
  ),
)
check('cartão fora do à vista (encargosVistaPct < encargosSobreVendaPct)', res.encargosVistaPct < res.encargosSobreVendaPct)

// Caso ICMS 0 — sem regressão: encargos 45,5% sem cartão no à vista
const res2 = calculateJucaPricing({
  custoProduto: 124,
  frete: 0,
  custoAdicional1: 0,
  custoAdicional2: 0,
  despesaFixaPct: 0,
  custosVariaveisPct: 0,
  custoFixoPct: 26.3,
  comissaoPct: 2,
  ipiPct: 0,
  impostoSaidaPct: 7.5,
  substTributariaPct: 0,
  taxaCartaoPct: 10,
  icmsEqualizadorPct: 0,
  lucratividadePct: 43,
})

console.log('== Caso ICMS 0: encargos à vista 35,8% (sem cartão) ==')
check('custoInterno = custo (124)', close(res2.custoInterno, 124))
check('encargos à vista 35,80%', close(res2.encargosVistaPct, 35.8, 0.001), `=${res2.encargosVistaPct}`)
// À vista: 124/0.642/0.57 = 339,0635... → 339,06
check('Preço à Vista 339,06', close(res2.salePrice, 339.06), `=${res2.salePrice}`)
check('Preço a Prazo = À Vista × 1,10', close(res2.precoAPrazo, res2.salePrice * 1.1), `=${res2.precoAPrazo}`)

if (failed > 0) {
  console.error(`\n${failed} verificação(ões) falharam`)
  process.exit(1)
}
console.log('\nTodos os testes de pricing passaram ✓')
