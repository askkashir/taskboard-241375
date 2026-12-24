const paths = {
  plus: 'M5 12h14M12 5v14',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5a9 9 0 1 0 10.5 10.5Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  filter: 'M3 7h11m4 0h3M3 17h3m4 0h11M18 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  chevron: 'M6 9l6 6 6-6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  done: 'm5 12 4 4L19 6',
  edit: 'M15 5l4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z',
  delete: 'M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14m-9 4v7m4-7v7',
  history: 'M3 10a9 9 0 1 1 1.5 7M3 4v6h6m3-3v5l3 2',
  reopen: 'M3 10a9 9 0 1 1 1.5 7M3 4v6h6',
  flag: 'M5 21V4q4-2 7 0t8 0v10q-4 2-8 0t-7 0',
  list: 'M10 6h11M10 12h11M10 18h11M3 5l1.5 1.5L7 4M3 11l1.5 1.5L7 10M3 17l1.5 1.5L7 16',
  close: 'M6 6l12 12M6 18 18 6',
  add: 'M5 12h14M12 5v14',
  theme: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 3v18',
}

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
