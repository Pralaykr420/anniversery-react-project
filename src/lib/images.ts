import { useEffect, useState } from 'react';

/**
 * AI-generated demo imagery, inlined as data URIs and split across
 * five lazy chunks so the shell paints before ~5 MB of art arrives.
 * `useImages()` triggers the dynamic imports once and re-renders
 * when the map is ready; <Img> shows a shimmering placeholder meanwhile.
 */
type ImgMap = Record<string, string>;
let cache: ImgMap | null = null;
let loading: Promise<ImgMap> | null = null;
const listeners = new Set<() => void>();

export function loadImages(): Promise<ImgMap> {
  if (cache) return Promise.resolve(cache);
  if (!loading) {
    loading = Promise.all([
      import('../assets/imgdata-01'),
      import('../assets/imgdata-02'),
      import('../assets/imgdata-03'),
      import('../assets/imgdata-04'),
      import('../assets/imgdata-05'),
    ]).then((mods) => {
      cache = Object.assign({}, ...mods.map((m) => m.default as ImgMap)) as ImgMap;
      listeners.forEach((fn) => fn());
      return cache as ImgMap;
    });
  }
  return loading as Promise<ImgMap>;
}

export function useImages(): ImgMap {
  const [, bump] = useState(0);
  useEffect(() => {
    if (cache) return;
    const fn = () => bump((n) => n + 1);
    listeners.add(fn);
    loadImages();
    return () => { listeners.delete(fn); };
  }, []);
  return cache ?? {};
}

/** Named art direction — one place that maps story beats to assets. */
export const ART = {
  chatShot: 'img-dea044c2fcc6db1e.jpg',
  bookshop: 'img-b4078df0e6ab91c5.webp',
  holiAnime: 'img-932b75f460283942.webp',
  holiReal: 'img-91a96b3acb1cc569.jpg',
  riverside: 'img-07446ad3f9154e87.webp',
  winterFair: 'img-1e79d177e51dc863.webp',
  teasing: 'img-070c63f0724a8aeb.webp',
  tongue: 'img-a23c98f179332a9d.webp',
  videoCall: 'img-af8c44a5677a9992.webp',
  proposalArt: 'img-d99501c9aee018d7.webp',
  proposalReal: 'img-5b499dbb917c2e94.jpg',
  lane: 'img-e77c332be0afecdb.webp',
  bike: 'img-8dbe6cdde5bbd51b.webp',
  ride: 'img-faead35fb30ae092.webp',
  cheek: 'img-f2e80d07692d62f9.webp',
  forehead: 'img-39f06d2aab6091f0.webp',
  camShoot: 'img-b51c6bf7e3e9fc23.webp',
  camRed: 'img-cb6c164d095dfa90.jpg',
  bridgeAnime: 'img-bec051aae2fb1fc5.jpg',
  aruPresent: 'img-cf9a84168dbfff6f.webp',
  aruShy: 'img-6b8ec75bf50a21d5.webp',
  aruSmirk: 'img-40418c7fe0620d63.webp',
  aruLaugh: 'img-cf28c14031df0cea.webp',
  aruKneel: 'img-cac85d57aaedd519.webp',
  aruCareer: 'img-cc095714108b6bce.webp',
  mimiWhite: 'img-db04e054cccb061d.webp',
  mimiShy: 'img-1a2da37280710f03.webp',
  mimiPout: 'img-ce89969e8c23c9a1.webp',
  mimiLaugh: 'img-b3bdb8c8e51a805a.webp',
  mimiSaree: 'img-cde1904921629cc3.webp',
  mimiProposal: 'img-cd5bd9ecc0cc597f.webp',
} as const;

export const ORBS = [
  { label: 'Lake bench', title: 'That Bench', img: 'img-89ff3f8d98ff9d91.jpg', line: 'Two feet of bench between us. Then one rose, and she burst out smiling.' },
  { label: 'Bridge', title: 'The Night Bridge', img: 'img-d42691ae15f72e2b.jpg', line: 'Shantinagar after dark was always ours.' },
  { label: 'Café', title: 'Café Night', img: 'img-c90229650db914f3.jpg', line: 'That smile across a café table… still works on me.' },
  { label: 'Puja', title: 'Dressed for Puja', img: 'img-bf113b2bec9b1584.jpg', line: 'She dresses up; I forget how to blink.' },
  { label: 'Laughter', title: 'That Laugh', img: 'img-2445ba27ae19a6b9.jpg', line: 'Whatever the fight, the laugh has the last word.' },
  { label: 'Sunflower', title: 'Sunflower in Hand', img: 'img-978698ab7ad9de66.jpg', line: 'A sunflower, and my sun beside me.' },
  { label: 'Holi', title: 'Holi, Together This Time', img: 'img-77f14ff3eacfcbae.jpg', line: 'Once I only watched from afar. Now the colour is ours.' },
  { label: 'The sulk', title: 'After the Sulk', img: 'img-ecf775de79b45f8e.jpg', line: 'After every sulk, this is the face I get.' },
  { label: 'Rose', title: 'The Rose', img: 'img-5b499dbb917c2e94.jpg', line: '14 February 2022. One knee, one rose, one yes.' },
] as const;

export const CAM_SHOTS = [
  { shoot: 'img-b51c6bf7e3e9fc23.webp', photo: 'img-cb6c164d095dfa90.jpg', caption: 'Red Banarasi, abir on her cheek — the camera did nothing, she did everything.' },
  { shoot: 'img-d98b4c7a7e64f6af.webp', photo: 'img-173d0e161bb96f81.jpg', caption: 'Fairy lights behind her, and somehow she is still the brightest thing in frame.' },
  { shoot: 'img-93a38c84f98990ab.webp', photo: 'img-b1ad585eb076529a.jpg', caption: 'And when the model is my quarrelsome lady, one upside-down shot is mandatory.' },
] as const;
