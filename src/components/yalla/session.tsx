import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {User} from '@supabase/supabase-js';
import {useQueryClient} from '@tanstack/react-query';
import {useRouter} from '@tanstack/react-router';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {lovable} from '@/integrations/lovable';
import {LovableMark} from '@lovable.dev/cloud-auth-js/react';
import {Lock,CheckCircle2} from 'lucide-react';
const SessionContext=createContext<{user:User|null;openJoin:()=>void}>({user:null,openJoin:()=>{}});
export const useSession=()=>useContext(SessionContext);
export function SessionProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [open,setOpen]=useState(false);const [mode,setMode]=useState<'signup'|'login'|'forgot'>('signup');const [type,setType]=useState('youth');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');const query=useQueryClient();const router=useRouter();
 useEffect(()=>{let alive=true;supabase.auth.getUser().then(({data})=>{if(alive)setUser(data.user);});const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED','INITIAL_SESSION'].includes(event))setUser(session?.user??null);if(['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)){router.invalidate();if(event!=='SIGNED_OUT')query.invalidateQueries();}if(event==='SIGNED_IN')setOpen(false);});return()=>{alive=false;data.subscription.unsubscribe();};},[query,router]);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');const f=new FormData(e.currentTarget);const email=String(f.get('email'));const password=String(f.get('password')??'');try{if(mode==='forgot'){const r=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});if(r.error)throw r.error;setSuccess('Check your email for a password reset link.');}else if(mode==='login'){const r=await supabase.auth.signInWithPassword({email,password});if(r.error)throw r.error;setOpen(false);}else{const r=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin,data:{full_name:String(f.get('name')),account_type:type,...(type==='youth'?{age:Number(f.get('age'))}:{})}}});if(r.error)throw r.error;setSuccess('Check your email to confirm your account. You can sign in after confirming.');}}catch(err){setError(err instanceof Error?err.message:'Please try again.');}finally{setBusy(false);}}
 async function social(provider: 'google' | 'lovable') {
  setError('');
  const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
  if ('error' in r && r.error) setError(r.error.message);
 }
 return (
  <SessionContext.Provider value={{ user, openJoin: () => { setMode('signup'); setSuccess(''); setError(''); setOpen(true); } }}>
   {children}
   <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="dialog-scroll">
     <DialogTitle className="text-2xl font-bold">
      {mode === 'signup' ? 'Your offline chapter starts here.' : mode === 'login' ? 'Good to see you again.' : 'Reset your password'}
     </DialogTitle>
     <DialogDescription>Yalla Offline · Private accounts. Real-life connections.</DialogDescription>
     {success ? (
      <div className="success-panel">
       <CheckCircle2 />
       <h3>Check your inbox</h3>
       <p>{success}</p>
       <Button className="mt-5" onClick={() => { setMode('login'); setSuccess(''); }}>Back to sign in</Button>
      </div>
     ) : (
      <>
       <form onSubmit={submit} className="form-stack">
        {mode === 'signup' && (
         <>
          <div className="flex gap-2">
           <Button type="button" variant={type === 'youth' ? 'secondary' : 'outline'} onClick={() => setType('youth')}>I’m 14–18</Button>
           <Button type="button" variant={type === 'parent' ? 'secondary' : 'outline'} onClick={() => setType('parent')}>Parent / Guardian</Button>
          </div>
          <label className="form-label">Full name<input className="field mt-2" name="name" required minLength={2} autoComplete="name" /></label>
          {type === 'youth' && (
           <label className="form-label">Age<select className="field mt-2" name="age">{[14, 15, 16, 17, 18].map(a => <option key={a}>{a}</option>)}</select></label>
          )}
         </>
        )}
        <label className="form-label">Email<input type="email" name="email" className="field mt-2" required autoComplete="email" /></label>
        {mode !== 'forgot' && (
         <label className="form-label">Password<input type="password" name="password" className="field mt-2" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
        )}
        {mode === 'signup' && type === 'youth' && (
         <label className="check-label"><input type="checkbox" required />I am 14–18 and my parent or guardian knows I am joining. Each activity requires separate guardian consent.</label>
        )}
        {mode === 'login' && (
         <Button type="button" variant="link" className="justify-start p-0" onClick={() => setMode('forgot')}>Forgot password?</Button>
        )}
        {error && <p role="alert" className="error-text">{error}</p>}
        <Button disabled={busy} type="submit" className="h-11">{busy ? 'Please wait…' : mode === 'signup' ? 'Create my account' : mode === 'login' ? 'Sign in' : 'Send reset link'}</Button>
       </form>
       {mode !== 'forgot' && (
        <>
         <div className="text-center text-xs text-muted-foreground">or continue with</div>
         <Button variant="outline" className="h-11" onClick={() => social('google')}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" /><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" /><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" /></svg>
          Continue with Google
         </Button>
         <Button variant="outline" className="h-11" onClick={() => social('lovable')}><LovableMark />Continue with Lovable</Button>
         <Button variant="link" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
          {mode === 'login' ? 'New here? Create an account' : 'Already part of the community? Sign in'}
         </Button>
        </>
       )}
      </>
     )}
     <p className="flex justify-center items-center gap-2 text-xs text-muted-foreground"><Lock size={12} />No public profiles. No rankings.</p>
    </DialogContent>
   </Dialog>
  </SessionContext.Provider>
 );
}
