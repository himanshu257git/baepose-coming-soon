import { BrandLogo } from './components/BrandLogo';
﻿import { StrictMode, useState, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import ComingSoon from './pages/ComingSoon';
import { staticWaitlist } from './services/api';

const Report = lazy(() => import('./components/LaunchReport').then(m=>({default:m.LaunchReport})));

function Admin() {
  const [key,setKey] = useState('');
  return <main className="font-grotesk max-w-6xl mx-auto p-5">
    <h1 className="font-editorial text-3xl my-5"><BrandLogo /> / Launch</h1>
    {key ? <>
      <button className="mb-4 underline" onClick={()=>setKey('')}>Sign out</button>
      <Suspense fallback="Loading..."><Report password={key}/></Suspense>
    </> : <form className="grid gap-4 max-w-md" onSubmit={e=>{
      e.preventDefault();
      setKey(String(new FormData(e.currentTarget).get('key')).trim());
    }}>
      <label>Report access key<input type="password" name="key" required minLength={32}
        className="border p-3 rounded-lg block w-full mt-2" autoComplete="current-password"/></label>
      <button className="bg-black text-white p-3 rounded-lg">Open report</button>
    </form>}
  </main>;
}

const admin = !staticWaitlist && location.pathname.replace(/\/$/,'') === '/admin/launch';
createRoot(document.getElementById('root')!).render(<StrictMode>{admin ? <Admin/> : <ComingSoon/>}</StrictMode>);
