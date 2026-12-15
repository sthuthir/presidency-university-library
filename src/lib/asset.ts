// Every image downloaded from the Paper design lives in src/assets/paper/ and is bundled by Vite.
// Use asset('<FILENAME>') with the file name from the Paper URL, e.g. asset('7WWXKCKT2KG8AH8FZY87G0PPMD.jpg').
const files = import.meta.glob('../assets/paper/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const byName: Record<string, string> = {}
for (const [path, url] of Object.entries(files)) {
  byName[path.split('/').pop()!] = url
}

export function asset(name: string): string {
  const url = byName[name]
  if (!url && import.meta.env.DEV) {
    console.warn(`Missing asset ${name}. Run scripts/fetch-paper-assets.sh with its Paper URL.`)
  }
  return url ?? ''
}

/** Icons from the Paper kit. `w` = white, `n` = navy. */
export const icons = {
  wArrowUp: '26VME47AG140BMXSC4DC92KA4Z.svg',
  wArrowRight: '2503BQM284NEFBVY2FPA0QR8XP.svg',
  wArrowLeft: '3J04Y9PVKDF1BGMY9M6DK4BW1F.svg',
  wMicrophone: '5V62JRM5WWE5KC7P2D29FW9YFE.svg',
  wXCircle: '0G1WNE3V2VTVEQGNVJS7A07QM5.svg',
  wBookmark: '5TBF84J3MF6H6J50XRP4VBFF1N.svg',
  wBell: '5PPPGDY8H1BGNQWFF8GXNCK91K.svg',
  wCamera: '2GYDF7KN3QJBEPHASPE664ZANN.svg',
  wPause: '4H22VZCKDW0ESCJJ1FSTJQ8ERA.svg',
  wCheck: '58ND752Q5FJBAT1GY6D6A4ETGD.svg',
  nArrowUp: '0S02KZCV94DD5D2E3ZXRJQR8R2.svg',
  nArrowRight: '0CHE71BW7FPAMZ94WPVMW3EPPH.svg',
  nArrowLeft: '2NB33W4CAM6E75T80F5AWHSYZP.svg',
  nPencil: '7GMFZ7K50QP8YPH6TP25PEY2PN.svg',
  nCheck: '7QE9JNGYV6D5Y3ZEQDR01TWCA4.svg',
  nPlay: '3EQCA83EPQA2EGDMZCB492ZA0N.svg',
  nPause: '04CFH2202FSSPPRAZAD441ENHN.svg',
  nHouse: '7J6MTBFHK9D0XVMZ8WFWQD3C73.svg',
  nHeadphones: '1BR8PM91TY948A6EH5ZKFQD8C8.svg',
  nBooks: '2RDFZ42X17K8EK0RRPZ4P1Z4MN.svg',
  nBookOpen: '1297T77ZM5437GMWEWZD30VT6Q.svg',
  nSearch: '6CQ59EZA2NDRNM8MAAMX0AT1G3.svg',
  nCap: '0DEHQJCYA0VDSEAB57ZV8XGWWA.svg',
  nArticle: '5M9YQE3J5KG92SSNYP9783Q2GD.svg',
  nGlobe: '233K0Z53S87QZAQS693BBH01A6.svg',
  nClock: '18SCSCTH6QZTWW18WAMME8YDNH.svg',
  nBell: '0SQHDRDSC8GX15350K3VYR0FVT.svg',
  nXCircle: '0K6V6Y1FRJS46CP3K5K2BGNG94.svg',
  nBookmark: '67JJYMM2YRP6QBZV4NRB1V0AA6.svg',
} as const
export type IconName = keyof typeof icons

export const brand = {
  logo: '347P5APG7SRTBYRSBJTEM22BMZ.png',
  symbol: '20R6B8E56N99DPGADYDWY3TWH3.svg',
  rabbit: '3MGXV13Y2V99JGRZRES7836GGX.svg',
} as const
