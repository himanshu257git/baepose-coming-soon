import { useEffect, useState } from 'react';
import { api, type LaunchReport as Report } from '../services/api';

export function LaunchReport({ password }: { password?: string }) {
  const [days, setDays] = useState('all');
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<Report>();
  const [error, setError] = useState('');
  const [tags, setTags] = useState({ source: 'instagram', medium: 'social', campaign: 'launch' });
  const [message, setMessage] = useState('');
  useEffect(() => {
    let live = true;
    setError('');
    setData(undefined);
    api.launch.report(days, page, password).then(result => { if (live) setData(result); })
      .catch(() => { if (live) setError('Unable to load the report. Check the access key and refresh.'); });
    return () => { live = false; };
  }, [days,page,version,password]);
  const views = data?.rows.reduce((n,r)=>n+r.views,0) ?? 0;
  const signups = data?.rows.reduce((n,r)=>n+r.signups,0) ?? 0;
  const link = new URL('/', location.origin);
  for (const [key,value] of Object.entries(tags)) {
    if (value.trim()) link.searchParams.set('utm_'+key,value.trim());
  }
  return <section className="bg-white border rounded-2xl p-5 space-y-5 min-w-0">
    <div className="flex items-center gap-3 flex-wrap">
      <h2 className="font-editorial text-2xl mr-auto">Launch traffic</h2>
      <select aria-label="Reporting period" className="rounded-lg border p-2" value={days}
        onChange={e=>{setDays(e.target.value);setPage(1)}}>
        <option value="all">All time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option>
      </select>
      <button className="underline" onClick={()=>setVersion(v=>v+1)}>Refresh</button>
    </div>
    <details className="rounded-xl bg-amber-50 p-4">
      <summary className="font-bold cursor-pointer">Create a campaign link</summary>
      <div className="grid sm:grid-cols-3 gap-3 my-4">
        {(['source','medium','campaign'] as const).map(k=><label key={k} className="capitalize font-bold text-sm">{k}
          <input className="block w-full rounded-lg border p-2 mt-1 bg-white font-normal" maxLength={80}
            value={tags[k]} onChange={e=>{setMessage('');setTags({...tags,[k]:e.target.value.replace(/[^\p{L}\p{N} ._+~-]/gu,'')})}}/></label>)}
      </div>
      <p className="text-sm">Use campaign labels only. Keep personal details out of links.</p>
      <code className="block my-3 break-all">{link.href}</code>
      <button className="font-bold underline" disabled={!tags.source.trim()} onClick={async()=>{
        try { await navigator.clipboard.writeText(link.href); setMessage('Copied'); }
        catch { setMessage('Select the URL above to copy it manually.'); }
      }}>Copy link</button> <span role="status">{message}</span>
    </details>
    {error ? <p role="alert">{error}</p> : !data ? <p role="status">Loading traffic...</p> : <>
      <div className="grid grid-cols-2 gap-3">
        <p className="bg-stone-100 rounded-xl p-4">Page views<strong className="block text-3xl">{views}</strong></p>
        <p className="bg-stone-100 rounded-xl p-4">New signups<strong className="block text-3xl">{signups}</strong></p>
      </div>
      <p className="text-sm text-stone-600">Dates use UTC. Repeat views count. Each email counts once, under its first signup source. Direct includes unknown referrals.</p>
      <div className="overflow-auto max-h-96">
        <table className="w-full text-sm text-left whitespace-nowrap [&_td]:p-3 [&_th]:p-3">
          <thead className="bg-stone-100 sticky top-0"><tr>{['Source','Medium','Campaign','Referrer','Views','Signups'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>{data.rows.map((row,i)=><tr key={i} className="border-b border-stone-200">
            <td>{row.source}</td><td>{row.medium}</td><td>{row.campaign || '-'}</td><td>{row.referrer || '-'}</td>
            <td>{row.views}</td><td>{row.signups}</td>
          </tr>)}</tbody>
        </table>
        {!data.rows.length && <p className="py-4">No activity for this period.</p>}
      </div>
      <h3 className="font-editorial text-xl">Waitlist</h3>
      {data.emails.map(e=><div key={e.email} className="flex flex-wrap justify-between gap-2 text-sm border-b border-stone-200 pb-2">
        <strong className="break-all">{e.email}</strong><span>{e.source}</span><time>{e.created_at.slice(0,10)}</time>
      </div>)}
      {!signups && <p>No signups yet.</p>}
      {signups>25 && <div className="flex gap-4 justify-center">
        <button disabled={page===1} className="disabled:opacity-40" onClick={()=>setPage(page-1)}>Previous</button>
        {page} / {Math.ceil(signups/25)}
        <button disabled={page*25>=signups} className="disabled:opacity-40" onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </>}
  </section>;
}
