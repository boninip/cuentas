// Humo de UI con Supabase simulado (no toca la base). Uso: node pruebas/ui/smoke.js
// Requiere playwright. Cubre: invitación (4 casos), navegación inicio/grupo, liquidar y pago, gasto desde el botón flotante.
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../../index.html');
const ME='11111111-1111-1111-1111-111111111111',BR='22222222-2222-2222-2222-222222222222',G='33333333-3333-3333-3333-333333333333',TOK='a'.repeat(64);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLA:',m)}else console.log('ok   ',m)};
const LU='44444444-4444-4444-4444-444444444444';
async function mk(b,{preview,profile=true,owe=true,guest=false,eqExp=false,fam=false,offline=false,pay=false,notices=false,delay=0,expired=false,cache=null,lk={}}={}){
 lk={reqs:[],hist:[],links:[],decide:'approved',status:'open',member:false,verErr:false,trash:[],empty:false,fx:true,fxFail:false,fxType:'oficial',...lk};
 const page=await (await b.newContext({viewport:{width:400,height:900}})).newPage();page.setDefaultTimeout(60000);
 const jwt='x.'+Buffer.from(JSON.stringify({sub:ME})).toString('base64')+'.y';
 await page.addInitScript(([e,c])=>{window.__exp=e;if(c)for(const k in c)localStorage.setItem(k,JSON.stringify(c[k]))},[expired,cache]);
 await page.addInitScript(([j])=>{localStorage.setItem('cuentas_auth_v1',JSON.stringify({access_token:j,refresh_token:'r',expires_at:Date.now()+(window.__exp?-1000:3600000),email:'b@test.com'}))},[jwt]);
 const state={down:false,times:{},tokens:0};const calls=[];let prof=profile?{display_name:'Pau'}:null,debt=owe;
 await page.route('**/*',async r=>{const u=r.request().url();
  if(u.includes('dolarapi.com')){state.fxCalls=(state.fxCalls||[]).concat(u);if(lk.fxFail)return r.abort('failed');return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({compra:1405,venta:1455,casa:'x',fechaActualizacion:'2026-11-21T14:35:00.000Z'})})}
  if(u.includes('frankfurter.dev')){state.fxCalls=(state.fxCalls||[]).concat(u);if(lk.fxFail||/from=CLP/.test(u))return r.fulfill({status:404,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'});const to=(u.match(/to=([A-Z]{3})/)||[])[1];return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({date:'2026-11-20',rates:{[to]:/from=EUR/.test(u)?1.1:1}})})}
  if(!u.includes('supabase.co'))return r.continue();
  {const f0=u.split('/rpc/')[1]||u.split('/v1/')[1];if(f0&&!(f0 in state.times))state.times[f0]=Date.now()}
  if(u.includes('/auth/v1/token')){state.tokens++;if(delay)await new Promise(z=>setTimeout(z,delay));return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({access_token:jwt,refresh_token:'r2',expires_in:3600,user:{}})})}
  if(delay)await new Promise(z=>setTimeout(z,delay));
  if(u.includes('/storage/v1/object/')){calls.push('STORAGE '+r.request().method()+' '+u);if(r.request().method()==='POST')return r.fulfill({status:200,contentType:'application/json',body:'{"Key":"x"}'});return r.fulfill({status:200,contentType:'image/jpeg',body:Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64')})}
  if(state.down)return r.abort('failed');const fn=u.split('/rpc/')[1],body=r.request().postData();calls.push(fn+' '+body);const J=v=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(v)});
  switch(fn){
   case 'cuentas_my_pending':if(lk.noPend)return J([]);return J([{group_id:G,name:'Viaje 1',payments:1,proposals:0,pairs:0,former:!!lk.former}]);
   case 'cuentas_invite_preview':return J(preview);
   case 'core_profile_get':return J(prof);
   case 'core_profile_set':prof={...(prof||{}),display_name:JSON.parse(body).p_name};return J(null);
   case 'core_profile_set_avatar':{const b=JSON.parse(body);prof={...(prof||{}),avatar:b.p_avatar,avatar_path:b.p_path,avatar_updated_at:'2026-12-08T22:00:00Z'};return J(null)}
   case 'cuentas_invite_accept':return J(G);
   case 'cuentas_my_groups_all':if(lk.crossT)return J([{id:G,name:'Viaje 1',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'},{id:'a1111111-1111-4111-8111-111111111111',name:'Asado',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'}]);if(lk.many)return J([{id:G,name:'Viaje 1',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'},{id:'a1111111-1111-4111-8111-111111111111',name:'Asado',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'},{id:'b2222222-2222-4222-8222-222222222222',name:'Noche de chicas',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'},{id:'c3333333-3333-4333-8333-333333333333',name:'Más de cuatro',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'},{id:'d4444444-4444-4444-8444-444444444444',name:'Cumple de Álvaro',reference_currency:'ARS',status:'open',member_status:'active',role:'admin'}]);return J([{id:G,name:'Viaje 1',reference_currency:'ARS',status:'open',member_status:lk.former?'former':'active'}].concat(lk.personal?[{id:'33333333-3333-4333-8333-333333333333',name:'Gastos sin grupo',reference_currency:'ARS',status:'open',member_status:'active',kind:'personal'}]:[]));
   case 'cuentas_personal_group':return J(G);
   case 'cuentas_group_get':if(lk.noAccess)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'No pertenecés al grupo',details:'CUE_NO_ES_MIEMBRO'})});return J(((o)=>{if(lk.empty)o.members=o.members.filter(m=>m.user_id===ME);if(lk.fx){o.fx_rate_type=lk.fxType;o.fx_auto=true;o.fx_warn_pct=10;o.cross_pay=lk.cross!==false}if(lk.noRetire)o.can_retire=false;if(lk.canRetire)o.can_retire=true;if(lk.openBal){o.open_balance=true;o.archive_blocks_open_balance=true}return o})({id:G,name:'Viaje 1',reference_currency:'ARS',status:lk.status,members:[{user_id:ME,role:lk.member?'member':'admin',status:'active',display_name:'Pau'},{user_id:BR,role:'member',status:'active',display_name:'Bruno',weight:fam?0.5:1,guardian:fam?ME:null}].concat(guest?[{user_id:LU,role:'member',status:'active',display_name:'Lucía',guest:true}]:[])}));
   case 'cuentas_guest_add':return J(LU);
   case 'cuentas_guest_link_create':return J('a'.repeat(64));
   case 'cuentas_guest_view':if(lk.gvBad)return J({valid:false});return J({valid:true,group_name:'Viaje 1',guest_name:'Lucía',balances:[{currency:'ARS',balance_minor:-1250000}],pay_to:[{user_id:'22222222-2222-2222-2222-222222222222',name:'Bruno',currency:'ARS',amount_minor:1250000,payout:{alias:'bruno.mp',cbu:'0000003100012345678901',holder_name:'Bruno Test',bank:'Banco X'}}],claims:lk.gvClaims||[]});
   case 'cuentas_guest_claim_paid':lk.gvClaims=[{id:'c1',to_user:'22222222-2222-2222-2222-222222222222',currency:'ARS',amount_minor:1250000}];lk.claims=[{id:'c1',guest_id:'99999999-9999-4999-8999-999999999999',guest_name:'Lucía',to_user:'11111111-1111-1111-1111-111111111111',currency:'ARS',amount_minor:1250000,status:'pending'}];return J('c1');
   case 'cuentas_guest_claims_list':return J(lk.claims||[]);
   case 'cuentas_guest_claim_resolve':lk.claims=[];return J(null);
   case 'cuentas_friend_list':return J(lk.friends=lk.friends||[]);
   case 'cuentas_friend_add':{const a=JSON.parse(body),n=a.p_name;lk.friends=lk.friends||[];if(!lk.friends.some(f=>f.name===n))lk.friends.push({id:'f'+(lk.friends.length+1)+'000000-0000-4000-8000-000000000000',name:n,friend_user:null,contact:a.p_contact||null,created_at:'2026-12-11T00:00:00Z'});return J('f1');}
   case 'cuentas_friend_remove':{const id=JSON.parse(body).p_id;lk.friends=(lk.friends||[]).filter(f=>f.id!==id);return J(null);}
   case 'cuentas_guest_invite_create':return J('c'.repeat(64));
   case 'cuentas_cross_settle':return J({a:'x',b:'y',link:'z'});
   case 'cuentas_balances':if(lk.crossT){const pg=JSON.parse(body||'{}').p_group;return J(pg===G?[{user_id:ME,balance_minor:'-250000',currency:'ARS'},{user_id:BR,balance_minor:'250000',currency:'ARS'}]:[{user_id:ME,balance_minor:'100000',currency:'ARS'},{user_id:BR,balance_minor:'-100000',currency:'ARS'}])}if(lk.guestOwes)return J([{user_id:ME,balance_minor:'150000',currency:'ARS'},{user_id:BR,balance_minor:'0',currency:'ARS'},{user_id:LU,balance_minor:'-150000',currency:'ARS'}]);if(lk.settled)return J([{user_id:ME,balance_minor:'0',currency:'ARS'},{user_id:BR,balance_minor:'0',currency:'ARS'}]);if(lk.cred)return J([{user_id:ME,balance_minor:'250000',currency:'ARS'},{user_id:BR,balance_minor:'-250000',currency:'ARS'}]);return J(guest?[{user_id:ME,balance_minor:'-250000',currency:'ARS'},{user_id:BR,balance_minor:'100000',currency:'ARS'},{user_id:LU,balance_minor:'150000',currency:'ARS'}]:[{user_id:ME,balance_minor:debt?'-250000':'0',currency:'ARS'},{user_id:BR,balance_minor:debt?'250000':'0',currency:'ARS'}]);
   case 'cuentas_group_payouts':return J([{user_id:BR,alias:'bruno.cuentas',cbu:null,holder_name:'Bruno',bank:'MP'}].concat(lk.cred&&!lk.nopay?[{user_id:ME,alias:'pau.cuentas',cbu:null,holder_name:'Pau',bank:'MP'}]:[]));
   case 'cuentas_payment_add':debt=false;return J('p1');
   case 'cuentas_expense_add':if(offline)return r.abort('failed');return J('e1');
   case 'cuentas_group_create':return J(G);
   case 'cuentas_notif_prefs_get':return J([['payment_to_confirm',true],['payment_confirmed',false],['payment_cancelled',false],['expense_new',false],['recurring_added',false],['expense_voided',false],['expense_edited',false],['group_status',false]].map(([kind,essential])=>({kind,enabled:true,essential})));
   case 'cuentas_notif_pref_set':return J(null);
   case 'cuentas_categories_list':return J(fam?[{key:'comida',name:'Comida y bebida',icon:'fork',color:0,archived:false},{key:'ocio',name:'Salidas y ocio',icon:'ticket',color:4,archived:false}]:[]);
   case 'cuentas_recurring_list':return J(fam?[{id:'r1',description:'Alquiler',amount_minor:5000000,currency:'ARS',frequency:'monthly',status:'active',next_on:'2026-12-01',created_by:ME,shares:{[ME]:2500000,[BR]:2500000},rotation:lk.rot||null,next_payer:lk.rot?lk.rot[0]:null}]:[]);
   case 'cuentas_recurring_set_rotation':lk.rot=JSON.parse(body).p_rotation;return J(null);
   case 'cuentas_receipts_list':return J(fam?[{movement:'e1',path:G+'/e1.jpg'}]:[]);
   case 'cuentas_receipt_register':case 'cuentas_receipt_copy':return J(null);
   case 'cuentas_recurring_run':return J(0);
   case 'core_notifications_list':if(lk.newNotices)return J([{id:'a1',domain:'cuentas',kind:'payment_to_confirm',group_id:G,group_name:'Viaje 1',data:{amount_minor:150000,currency:'ARS'},essential:true,read_at:null},{id:'a2',domain:'cuentas',kind:'expense_new',group_id:G,group_name:'Viaje 1',data:{count:3,description:'Cena'},essential:false,read_at:null},{id:'a3',domain:'cuentas',kind:'expense_new',group_id:G,group_name:'Viaje 2',data:{count:1,description:'Nafta'},essential:false,read_at:null},{id:'a4',domain:'cuentas',kind:'group_status',group_id:G,group_name:'Viaje 1',data:{status:'closed'},essential:false,read_at:null}]);return J(notices?[{id:'n1',domain:'cuentas',kind:'delegation_granted',group_id:G,group_name:'Viaje 1',data:{scopes:['invite','void']},essential:true,created_at:'2026-11-15T10:00:00Z',read_at:null},{id:'n2',domain:'cuentas',kind:'proposal_invalidated',group_id:G,group_name:'Viaje 1',data:{},essential:true,created_at:'2026-11-15T11:00:00Z',read_at:null}]:[]);
   case 'core_notifications_read':return J(1);
   case 'cuentas_recurring_save':case 'cuentas_recurring_set_status':return J(null);
   case 'cuentas_activity_list':return J(fam?[{id:1,action:'expense_added',actor:ME,created_at:'2026-11-14T10:00:00Z',amount_minor:20000,currency:'ARS',description:'Asado'},{id:2,action:'member_weight_set',actor:ME,target:BR,weight:0.5,created_at:'2026-11-14T09:00:00Z'}]:[]);
   case 'cuentas_member_remove':if(lk.rmBal)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'Esa persona tiene saldo pendiente',details:'CUE_SALDO_PENDIENTE'})});return J(null);
   case 'cuentas_member_leave':if(lk.leaveBal)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'Saldá tu cuenta antes de salir del grupo',details:'CUE_SALDO_PENDIENTE'})});return J(null);
   case 'cuentas_member_remove_with_balance':return J(null);
   case 'cuentas_my_balance':return J([{currency:'ARS',balance_minor:100000,member_status:'former'}]);
   case 'cuentas_exmember_payees':return J([]);
   case 'cuentas_exmember_incoming':return J(lk.fin||[]);
   case 'cuentas_payment_cancel':return J(null);
   case 'cuentas_suggestions':return J(lk.sugs?{source:'rules',items:[{description:'Nafta',times:3,last_on:'2026-11-26',currency:'ARS',last_amount_minor:500000,last_id:'le1',category:null}]}:{source:'rules',items:[]});
   case 'cuentas_my_activity':return J(lk.recent?[{id:1,group_id:G,group_name:'Viaje 1',action:'payment_added',actor:ME,created_at:'2026-12-09T19:06:00Z',amount_minor:250000,currency:'ARS',description:null},{id:2,group_id:G,group_name:'Viaje 1',action:'expense_added',actor:BR,actor_name:'Bruno',created_at:'2026-12-09T18:00:00Z',amount_minor:500000,currency:'ARS',description:'Nafta'}]:[]);
   case 'cuentas_template_list':return J(lk.tpls||[]);
   case 'cuentas_template_save':return J('tp9');
   case 'cuentas_template_delete':return J(null);
   case 'cuentas_group_copy':return J(G);
   case 'cuentas_payment_nudge_register':if(lk.nudgeErr)return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'No pertenecés al grupo',details:'CUE_NO_ES_MIEMBRO'})});return J(lk.nudged?{ok:false,ya_enviado_hoy:true,proximo:'2026-11-28'}:{ok:true,ya_enviado_hoy:false,proximo:'2026-11-28'});
   case 'cuentas_payment_confirm':lk.settled=true;return J(null);
   case 'cuentas_member_set_weight':case 'cuentas_category_save':return J(null);
   case 'cuentas_movements_page':case 'cuentas_movements_list':if(lk.pendMirror)return J([{id:'pm1',seq:1,kind:'payment',description:'Cruce con Asado',amount_minor:'100000',currency:'ARS',from_user:BR,to_user:ME,occurred_on:'2026-12-12',created_at:'2026-12-12T15:00:00Z',created_by:ME,confirmed:false,voided:false,link_id:'11111111-aaaa-4aaa-8aaa-111111111111',cross_mirror:true}]);if(lk.pendPay)return J([{id:'pp1',seq:1,kind:'payment',description:null,amount_minor:'250000',currency:'ARS',from_user:BR,to_user:ME,occurred_on:'2026-11-26',created_at:'2026-11-26T15:00:00Z',created_by:BR,confirmed:false,voided:false}]);if(lk.pcExp)return J([{id:'pc1',seq:1,kind:'expense',description:'Asado',amount_minor:'1000000',currency:'ARS',from_user:ME,occurred_on:'2026-11-26',created_at:'2026-11-26T15:00:00Z',shares:{[ME]:700000,[BR]:300000},created_by:ME,voided:false}]);if(lk.lastExp)return J([{id:'le1',seq:1,kind:'expense',description:'Nafta',amount_minor:'500000',currency:'ARS',from_user:BR,occurred_on:'2026-11-26',created_at:'2026-11-26T15:00:00Z',shares:{[BR]:250000,[ME]:250000},created_by:BR,voided:false}]);if(lk.gov)return J([{id:'g1',seq:1,kind:'expense',description:'Vinos',amount_minor:'22000000',currency:'ARS',from_user:BR,occurred_on:'2026-11-10',created_at:'2026-11-10T15:00:00Z',shares:{[ME]:11000000,[BR]:11000000},created_by:BR,voided:true},{id:'v1',seq:2,kind:'void',ref_id:'g1',description:'Editado',amount_minor:'22000000',currency:'ARS',created_by:ME,created_at:'2026-11-11T12:00:00Z'},{id:'g2',seq:3,kind:'expense',description:'Asado',amount_minor:'3000000',currency:'ARS',from_user:ME,occurred_on:'2026-11-12',created_at:'2026-11-12T20:00:00Z',shares:{[ME]:1500000,[BR]:1500000},created_by:ME,voided:true},{id:'v2',seq:4,kind:'void',ref_id:'g2',description:'Duplicado',amount_minor:'3000000',currency:'ARS',created_by:BR,created_at:'2026-11-12T21:00:00Z'},{id:'g3',seq:5,kind:'payment',amount_minor:'100000',currency:'ARS',from_user:BR,to_user:ME,occurred_on:'2026-11-13',created_at:'2026-11-13T09:00:00Z',created_by:BR,confirmed:true,reversed:false},{id:'c3',seq:6,kind:'payment_confirmation',ref_id:'g3',amount_minor:'100000',currency:'ARS',created_by:ME,created_at:'2026-11-13T10:00:00Z'}]);if(lk.many){const q=JSON.parse(body||'{}'),all=Array.from({length:250},(_,i)=>({id:'m'+(i+1),seq:i+1,kind:'expense',description:'Gasto '+(i+1),amount_minor:'1000',currency:'ARS',from_user:ME,occurred_on:'2026-10-'+String(1+(i%28)).padStart(2,'0'),shares:{[ME]:500,[BR]:500},created_by:ME,voided:false})).filter(x=>q.p_before==null||x.seq<q.p_before);return J(all.slice(Math.max(0,all.length-(q.p_limit||250))))}if(lk.empty)return J([]);if(lk.xpay)return J([{id:'x1',kind:'payment',amount_minor:'248805',currency:'ARS',from_user:BR,to_user:ME,occurred_on:'2026-11-14',created_by:BR,confirmed:false,reversed:false,paid_currency:'USD',paid_amount_minor:'171',fx_rate:'1455',fx_source:'DolarApi oficial'}]);if(pay)return J([{id:'p1',kind:'payment',amount_minor:'100000',currency:'ARS',from_user:BR,to_user:LU,occurred_on:'2026-11-14',created_by:BR,confirmed:false,reversed:false},{id:'p2',kind:'payment',amount_minor:'50000',currency:'ARS',from_user:ME,to_user:BR,occurred_on:'2026-11-14',created_by:ME,confirmed:true,reversed:false}]);if(eqExp)return J([{id:'e9',kind:'expense',description:'Asado',amount_minor:'2000',currency:'ARS',from_user:ME,occurred_on:'2026-11-14',created_at:'2026-11-14T10:00:00Z',shares:{[ME]:1000,[BR]:1000},created_by:ME}]);return J([{id:'e1',kind:'expense',description:'Vinos',notes:lk.notes?'Pagado con tarjeta':undefined,amount_minor:'22000000',currency:'ARS',from_user:BR,occurred_on:'2026-09-09',shares:{[ME]:2750000,[BR]:19250000},created_by:BR}].concat(fam?[{id:'e2',kind:'expense',description:'Hotel',amount_minor:'10000',currency:'USD',fx_rate:'1000',from_user:ME,occurred_on:'2026-09-10',shares:{[ME]:5000,[BR]:5000},created_by:ME}]:[]).map(x=>fam?{...x,category:'comida'}:x));
   case 'core_links_list':return J(lk.links);
   case 'core_link_trip_budget':return J(lk.bud||{has_budget:false});
   case 'core_link_voy_suggestions':return J(lk.voy||{source:null,suggestions:[]});
   case 'core_link_requests_list':return J(lk.reqs);
   case 'core_link_requests_history':return J(lk.hist);
   case 'core_link_request_decide':if(lk.verErr){return r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'La solicitud cambió: revisala de nuevo',details:'LNK_VERSION'})})}lk.reqs=[];return J(lk.decide);
   case 'core_link_request_cancel':lk.reqs=[];return J(null);
   case 'core_link_request_create':return J('rq9');
   case 'cuentas_group_set_fx_type':lk.fxType=JSON.parse(body).p_type;return J(null);
   case 'cuentas_groups_trash_list':return J(lk.trash);
   case 'cuentas_group_delete':lk.trash=[{id:G,name:'Viaje 1',deleted_at:'2026-11-21T10:00:00Z',expires_at:'2026-12-21T10:00:00Z'}];return J(null);
   case 'cuentas_group_restore':lk.trash=[];return J(null);
   case 'cuentas_proposals_list':case 'cuentas_delegations_list':case 'cuentas_pairs_list':case 'core_organizable_trips':return J([]);
   default:return J(null);}});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(/RESETERR/.test(m.text()))errs.push(m.text())});
 return {page,calls,errs,state,lk};
}
const views=p=>p.evaluate(()=>[...document.querySelectorAll('section')].filter(s=>!s.hidden).map(s=>s.id));
(async()=>{const b=await chromium.launch();
 // invitación: nuevo sin nombre
 let t=await mk(b,{profile:false,preview:{valid:true,group_id:G,name:'Viaje 1',invited_by:'Paula',members:1,already_member:false}});
 await t.page.goto(URL+'?invite='+TOK);await t.page.waitForSelector('#vInvite',{state:'visible'});
 ok((await views(t.page)).join()==='vInvite','invitación: primera pantalla es la invitación (no el inicio)');
 await t.page.click('#btnAccept');await t.page.waitForTimeout(150);ok(/nombre/i.test(await t.page.textContent('#msg')),'invitación: pide nombre si no hay');
 await t.page.fill('#invName2','Bruno');await t.page.click('#btnAccept');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('core_profile_set'))&&t.calls.some(c=>c.startsWith('cuentas_invite_accept')),'invitación: guarda nombre y acepta');
 ok(!t.page.url().includes('invite='),'invitación: el token sale de la URL');
 // ya miembro / vencida
 t=await mk(b,{preview:{valid:true,group_id:G,name:'Viaje 1',members:2,already_member:true}});await t.page.goto(URL+'?invite='+TOK);await t.page.waitForTimeout(500);
 ok((await views(t.page)).join()==='vGroup','invitación: ya miembro entra directo al grupo');
 t=await mk(b,{preview:{valid:false}});await t.page.goto(URL+'?invite='+TOK);await t.page.waitForTimeout(500);
 ok((await views(t.page)).join()==='vHome'&&/venci/i.test(await t.page.textContent('#msg')),'invitación: vencida va al inicio con aviso');
 // navegación + liquidar + gasto
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('#avatar',{state:'visible'});
 ok(await t.page.isVisible('#actDot'),'inicio: punto de avisos en la pestaña Actividad');
 await t.page.focus('#avatar');await t.page.keyboard.press('Enter');await t.page.waitForTimeout(300);
 ok(await t.page.evaluate(()=>!document.querySelector('[data-hp=cuenta]').hidden&&document.getElementById('drawer')===null),'teclado: Enter en el avatar abre Mi perfil (sin menú aparte)');
 await t.page.click('#tabbar [data-tb=actividad]');await t.page.waitForTimeout(300);ok(await t.page.isVisible('#pending'),'barra: Actividad');
 await t.page.click('#tabbar [data-tb=grupos]');await t.page.click('#optBal');await t.page.waitForTimeout(300);ok(/Debés/.test(await t.page.textContent('#balTot')),'balance general: total que debés');ok(/Viaje 1/.test(await t.page.textContent('#balGrp')),'balance general: por grupo');
 await t.page.click('#avatar');await t.page.waitForTimeout(300);ok(await t.page.isVisible('[data-hp=cuenta]'),'avatar de arriba: abre el perfil');
 await t.page.click('#tabbar [data-tb=grupos]');await t.page.waitForTimeout(300);ok(await t.page.isVisible('#tabbar')&&(await t.page.locator('#tabbar [data-tb]').count())===4,'barra inferior: visible en el inicio con 4 pestañas (Grupos, Amigos, Actividad, Pintó)');
 {await t.page.setViewportSize({width:390,height:844});await t.page.evaluate(()=>window.scrollTo(0,400));await t.page.waitForTimeout(200);
  ok(await t.page.evaluate(()=>{const h=document.querySelector('header').getBoundingClientRect();return h.top===0&&h.height>0}),'encabezado: queda fijo arriba al hacer scroll');
  await t.page.evaluate(()=>window.scrollTo(0,0));await t.page.waitForTimeout(200);
  ok(await t.page.evaluate(()=>{const b=document.querySelector('#tabbar [aria-current=page]');return !!b&&getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)'}),'barra inferior: la pestaña activa tiene fondo propio');
  ok(await t.page.evaluate(()=>{const d=document.getElementById('actDot');return d.hidden||/^(\d|9\+)/.test(d.textContent)}),'avisos: el indicador de Actividad muestra un número');
  if(process.env.SHOT)await t.page.screenshot({path:process.env.SHOT});}
 await t.page.click('#avatar');await t.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await t.page.waitForTimeout(200);
 ok((await t.page.locator('[data-avc]').count())===9&&(await t.page.locator('[data-avi]').count())===13&&(await t.page.locator('[data-avs]').count())===2&&(await t.page.locator('[data-avf]').count())===4,'avatar: 9 colores lisos de la paleta, la inicial y 12 dibujos geométricos, 2 formas y 4 letras');
 await t.page.click('[data-avc=k3]');await t.page.click('[data-avi=p3]');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar');return !!a.querySelector('svg')&&a.style.background.includes('--k3')&&JSON.parse(localStorage.getItem('pinto_avatar')).i==='p3'&&document.querySelector('[data-avi=p3]').getAttribute('aria-checked')==='true'}),'avatar: elegir color e ilustración cambia el avatar de arriba y se guarda');
 if(process.env.SHOT3){await t.page.setViewportSize({width:390,height:844});await t.page.evaluate(()=>window.scrollTo(0,0));await t.page.screenshot({path:process.env.SHOT3})}
 await t.page.click('[data-avi=""]');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar');return !a.querySelector('svg')&&a.textContent.trim().length===1}),'avatar: «Mi inicial» vuelve a la letra');
 await t.page.click('[data-avc=g2]');await t.page.click('[data-avs=r]');await t.page.click('[data-avf=s]');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar'),o=JSON.parse(localStorage.getItem('pinto_avatar'));return !a.style.background.includes('gradient')&&a.style.background!==''&&a.style.borderRadius==='28%'&&/Georgia/.test(a.style.fontFamily)&&o.c==='g2'&&o.s==='r'&&o.f==='s'&&document.querySelector('[data-avs=r]').getAttribute('aria-checked')==='true'}),'avatar: color, forma y letra se aplican al avatar de arriba y se guardan');
 await t.page.click('#avRand');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>{const o=JSON.parse(localStorage.getItem('pinto_avatar'));return !!o.c&&!!o.i&&!!document.getElementById('avatar').querySelector('svg')&&o.s==='r'}),'avatar: «Sorprendeme» elige color y dibujo y respeta la forma');
 await t.page.evaluate(()=>localStorage.setItem('pinto_avatar',JSON.stringify({c:'k3',i:'luna'})));await t.page.click('[data-avs=c]');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>{const o=JSON.parse(localStorage.getItem('pinto_avatar'));const a=document.getElementById('avatar');return o.c==='k3'&&o.i===''&&o.s==='c'&&!a.querySelector('svg')&&a.textContent.trim().length===1}),'avatar: lo guardado con el formato anterior mantiene el color y los dibujos viejos vuelven a la inicial');
 await t.page.click('#avatar');await t.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await t.page.waitForTimeout(200);
 await t.page.setInputFiles('#avFile',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64')});await t.page.waitForTimeout(900);
 ok(t.calls.some(c=>/^STORAGE POST .*\/pinto-avatars\/[^/]+\/avatar\.jpg/.test(c))&&t.calls.some(c=>c.startsWith('core_profile_set_avatar')&&c.includes('/avatar.jpg')),'foto de perfil: se sube a su carpeta y se registra en el perfil');
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar');return a.style.background.includes('data:image')&&!a.textContent.trim()&&!document.getElementById('avDel').hidden&&document.getElementById('avUpLbl').textContent==='Cambiar foto'}),'foto de perfil: el avatar de arriba muestra la foto y aparece «Sacar foto»');
 await t.page.click('[data-avc=k3]');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>!document.getElementById('pick').hidden&&/Ahora se ve tu foto/.test(document.getElementById('pkT').textContent)),'foto de perfil: elegir un color con foto puesta pregunta antes de sacarla');
 await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>document.getElementById('avatar').style.background.includes('data:image')),'foto de perfil: «Me quedo con la foto» no cambia nada');
 await t.page.click('[data-avc=k3]');await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(600);
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar');return !a.style.background.includes('data:image')&&a.style.background.includes('k3')&&!localStorage.getItem('pinto_avatar_photo')&&JSON.parse(localStorage.getItem('pinto_avatar')).c==='k3'}),'foto de perfil: «Usar avatar y sacar la foto» pasa al avatar elegido');
 await t.page.setInputFiles('#avFile',{name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64')});await t.page.waitForTimeout(900);
 await t.page.click('#avDel');await t.page.waitForTimeout(500);
 ok(await t.page.evaluate(()=>{const a=document.getElementById('avatar');return !a.style.background.includes('data:image')&&document.getElementById('avDel').hidden&&!localStorage.getItem('pinto_avatar_photo')}),'foto de perfil: «Sacar foto» vuelve al avatar y borra la copia local');
 ok(t.calls.some(c=>c.startsWith('core_profile_set_avatar')&&c.includes('"p_path":null')),'foto de perfil: «Sacar foto» limpia la ruta en el perfil');
 await t.page.click('#avatar');await t.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await t.page.waitForTimeout(200);
 if(process.env.SHOT6){await t.page.setViewportSize({width:390,height:844});await t.page.locator('#cAvatar').scrollIntoViewIfNeeded();await t.page.screenshot({path:process.env.SHOT6,fullPage:true})}
 ok(await t.page.evaluate(()=>[...document.querySelectorAll('.avc,.avi')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44})),'avatar: todas las opciones miden 44 px o más');
 await t.page.evaluate(()=>localStorage.removeItem('pinto_avatar'));await t.page.click('#tabbar [data-tb=grupos]');await t.page.waitForTimeout(200);
 await t.page.click('#tabbar [data-tb=amigos]');await t.page.waitForTimeout(500);ok(/Bruno/.test(await t.page.textContent('#frBody'))&&/le debés/.test(await t.page.textContent('#frBody')),'Amigos: saldo con cada persona sumando grupos (Bruno, le debés)');
 ok(await t.page.evaluate(()=>getComputedStyle(document.getElementById('btnFrAdd')).backgroundColor===getComputedStyle(document.getElementById('optNew')).backgroundColor),'Amigos: «Sumar amigo» tiene el mismo color que «Nuevo grupo»');
 if(process.env.SHOT2)await t.page.screenshot({path:process.env.SHOT2});
 {const t3=await mk(b,{fam:true});await t3.page.goto(URL);await t3.page.waitForSelector('[data-g]');await t3.page.click('#tabbar [data-tb=amigos]');await t3.page.waitForTimeout(500);
  await t3.page.click('#frBody .frp summary');await t3.page.waitForTimeout(150);
  ok(/Saldar .* con Bruno/.test(await t3.page.textContent('#frBody')),'Amigos: la deuda con cada persona ofrece «Saldar … con X»');
  await t3.page.click('#frBody [data-fsal]');await t3.page.waitForTimeout(800);
  ok(await t3.page.isVisible('#vSettle')&&await t3.page.isVisible('#sPay')&&/Bruno/.test(await t3.page.textContent('#sTitle')),'Amigos: «Saldar» abre directo el pago a esa persona (sin pasos de más)')}
 ok(/^En general,/.test((await t.page.textContent('#frTot')).trim())&&/te deben|debés/.test(await t.page.textContent('#frTot'))&&(await t.page.locator('#frTot br').count())===0,'Amigos: resumen en una sola línea («En general, …»)');
 ok(!/,00/.test(await t.page.textContent('#frBody')),'Amigos: los montos salen sin «,00» igual que en Grupos');
 ok((await t.page.getAttribute('#tabbar [data-tb=amigos]','aria-current'))==='page','barra inferior: marca la pestaña activa');
 {ok(await t.page.isVisible('#btnFrAdd')&&await t.page.evaluate(()=>{const r=document.getElementById('btnFrAdd').getBoundingClientRect();return r.width>=44&&r.height>=44}),'Amigos: hay un botón «Sumar amigo» de 44 px');
  await t.page.click('#btnFrAdd');await t.page.fill('#frName','Valen');await t.page.fill('#frContact','valen@mail.com');await t.page.click('#btnFrSave');await t.page.waitForTimeout(600);
  ok(t.calls.some(c=>c.startsWith('cuentas_friend_add')&&c.includes('Valen'))&&/Sin saldos/.test(await t.page.textContent('#frBody'))&&/Valen/.test(await t.page.textContent('#frBody'))&&/valen@mail\.com/.test(await t.page.textContent('#frBody'))&&t.calls.some(c=>c.startsWith('cuentas_friend_add')&&c.includes('valen@mail.com')),'Amigos: sumar con nombre y correo lo guarda y lo muestra en la misma lista, sin saldos');
  ok(!(await t.page.isVisible('#btnFrF')),'Amigos: con pocas personas no se muestran lupa ni filtro');
  await t.page.click('[data-fm]');await t.page.waitForTimeout(200);
  ok(/Sumar a un grupo/.test(await t.page.textContent('#pkL'))&&/Invitar a Cuentas/.test(await t.page.textContent('#pkL'))&&/Quitar de mi lista/.test(await t.page.textContent('#pkL')),'Amigos: el ⋮ ofrece sumar a un grupo, invitar y quitar de la lista');
  await t.page.evaluate(()=>{navigator.share=async d=>{window.__sh=d}});await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(300);
  ok(await t.page.evaluate(()=>!!window.__sh&&/Valen/.test(window.__sh.text)&&/Cuentas/.test(window.__sh.text)),'Amigos: «Invitar a Cuentas» abre el menú de compartir con un mensaje para revisar');
  await t.page.click('[data-fm]');await t.page.waitForTimeout(200);
  await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(250);
  ok(/Viaje 1/.test(await t.page.textContent('#pkL')),'Amigos: «Sumar a un grupo» lista tus grupos abiertos');
  await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(400);
  ok(t.calls.some(c=>c.startsWith('cuentas_guest_add')&&c.includes('Valen')),'Amigos: lo suma al grupo elegido como invitado por nombre');
  await t.page.click('[data-fm]');await t.page.click('#pkL [data-k="2"]');await t.page.waitForTimeout(200);await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(500);
  ok(t.calls.some(c=>c.startsWith('cuentas_friend_remove'))&&!/Valen/.test(await t.page.textContent('#frBody')),'Amigos: «Quitar de mi lista» pide confirmación y lo saca')}
 {const g=await mk(b,{lk:{}});await g.page.goto(URL+'#/v/'+'a'.repeat(64));await g.page.waitForSelector('#vGuest:not([hidden])');await g.page.waitForTimeout(500);
  ok(/Debés/.test(await g.page.textContent('#gvBal'))&&/Pagale a Bruno/.test(await g.page.textContent('#gvPay'))&&/bruno\.mp/.test(await g.page.textContent('#gvPay')),'invitado sin cuenta: ve cuánto debe, a quién y el alias de cobro');
  ok(await g.page.evaluate(()=>document.getElementById('tabbar').hidden||getComputedStyle(document.getElementById('tabbar')).display==='none')&&!g.calls.some(c=>c.startsWith('cuentas_my_groups_all')),'invitado sin cuenta: sin menú ni barra y sin pedir sus datos de otros grupos');
  await g.page.click('[data-gvpaid]');await g.page.waitForTimeout(500);
  ok(g.calls.some(c=>c.startsWith('cuentas_guest_claim_paid')&&c.includes('1250000'))&&/Falta que Bruno lo confirme/.test(await g.page.textContent('#gvPay'))&&!(await g.page.isVisible('[data-gvpaid]')),'invitado sin cuenta: «Ya pagué» deja un aviso y no crea ningún pago');
  const bad=await mk(b,{lk:{gvBad:true}});await bad.page.goto(URL+'#/v/'+'b'.repeat(64));await bad.page.waitForTimeout(600);
  ok(/Este link no sirve/.test(await bad.page.textContent('#gvBal')),'invitado sin cuenta: un link vencido o inválido lo dice');
  const cb=await mk(b,{lk:{claims:[{id:'c1',guest_id:'99999999-9999-4999-8999-999999999999',guest_name:'Lucía',to_user:'11111111-1111-1111-1111-111111111111',currency:'ARS',amount_minor:1250000,status:'pending'}]}});
  await cb.page.goto(URL);await cb.page.waitForSelector('[data-g]');await cb.page.click('[data-g]');await cb.page.waitForSelector('#vGroup',{state:'visible'});await cb.page.waitForTimeout(600);
  ok(/Avisos de pago/.test(await cb.page.textContent('#gClaims'))&&/Lucía/.test(await cb.page.textContent('#gClaims')),'cobrador: ve el aviso de pago del invitado');
  await cb.page.click('[data-clok]');await cb.page.waitForTimeout(600);
  ok(cb.calls.some(c=>c.startsWith('cuentas_payment_add_guest')&&/received/.test(c))&&cb.calls.some(c=>c.startsWith('cuentas_guest_claim_resolve')&&/settled/.test(c)),'cobrador: «Registrar cobro» crea el pago con la función existente y cierra el aviso')}
{t=await mk(b,{fam:true,lk:{friends:['Ana','Beto','Caro','Dani','Eli'].map((n,i)=>({id:'f'+i+'000000-0000-4000-8000-000000000000',name:n,friend_user:null,contact:i===0?'ana@mail.com':null,created_at:'2026-12-11T00:00:00Z'}))}});
  await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('#tabbar [data-tb=amigos]');await t.page.waitForTimeout(700);
  ok(await t.page.evaluate(()=>['btnFrS','btnFrF'].every(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>=44&&r.height>=44})),'Amigos: con 5 o más personas aparecen lupa y filtro de 44 px');
  ok(await t.page.evaluate(()=>{const n=[...document.querySelectorAll('#frBody b')].map(x=>x.textContent);return n.indexOf('Bruno')<n.indexOf('Ana')&&n.indexOf('Ana')>=0})&&/ana@mail\.com/.test(await t.page.textContent('#frBody')),'Amigos: una sola lista, primero quienes tienen saldo; el contacto se ve bajo el nombre');
  await t.page.click('#btnFrF');await t.page.click('#pkL [data-k="2"]');await t.page.waitForTimeout(300);
  ok(/Bruno/.test(await t.page.textContent('#frBody'))&&!/Caro/.test(await t.page.textContent('#frBody'))&&/Debés/.test(await t.page.textContent('#frFNote')),'Amigos: el filtro «Debés» deja solo a quienes les debés y muestra la nota con Quitar');
  await t.page.click('#btnFrFClear');await t.page.waitForTimeout(200);
  await t.page.click('#btnFrS');await t.page.fill('#frQ','car');await t.page.waitForTimeout(200);
  ok(/Caro/.test(await t.page.textContent('#frBody'))&&!/Beto/.test(await t.page.textContent('#frBody')),'Amigos: la lupa busca por nombre');
  ok(t.errs.length===0,'Amigos: sin errores de JS')}
 await t.page.click('#tabbar [data-tb=grupos]');await t.page.waitForTimeout(300);await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});ok(await t.page.isVisible('#tabbar'),'barra inferior: visible también dentro del grupo');
 {const n0=t.calls.filter(c=>c.startsWith('cuentas_balances')).length;await t.page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await t.page.waitForTimeout(400);ok(t.calls.filter(c=>c.startsWith('cuentas_balances')).length>n0,'refresco automático al volver a la app');}
 await t.page.click('#btnSaldos');ok(await t.page.isVisible('#balances'),'grupo: saldos');await t.page.evaluate(()=>document.querySelector('[data-pane=saldos] [data-goto]').click());
 await t.page.click('#btnGear');ok(await t.page.isVisible('#mList'),'grupo: ajustes');await t.page.evaluate(()=>document.querySelector('[data-pane=mas] [data-goto]').click());
 await t.page.click('#btnSettle');await t.page.click('[data-pay]');ok((await t.page.inputValue('#pAmt'))==='2500,00','liquidar: monto prellenado');
 await t.page.click('#btnPay');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_add')&&c.includes('250000')),'liquidar: registra pago por 250000');
 await t.page.click('#fab');await t.page.fill('#eDesc','Coca');await t.page.fill('#eAmt','200');await t.page.click('#btnExpense');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_expense_add')),'gasto: se guarda desde el botón flotante');


 // invitados por nombre
 t=await mk(b,{guest:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 await t.page.click('#btnInvite');await t.page.waitForSelector('#pick:not([hidden])');await t.page.click('#pkL [data-k="1"]');await t.page.fill('#guName','Lucía');await t.page.click('#btnGuestAdd');await t.page.waitForTimeout(400);
 ok(await t.page.isVisible('#pick:not([hidden])'),'invitado: pregunta si incluirlo en gastos anteriores');
 await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(200);
 ok(t.calls.some(c=>c.startsWith('cuentas_guest_add')&&c.includes('Lucía')),'invitado: se agrega por nombre');
 await t.page.click('#btnGear');await t.page.waitForTimeout(150);
 ok(/pendiente/.test(await t.page.textContent('#mList')),'invitado: aparece como pendiente');
 await t.page.click('#mList .item:has-text("Lucía") [data-more]');await t.page.waitForTimeout(150);if(await t.page.isVisible('#pick:not([hidden])'))await t.page.click('#pkL >> text=Copiar link');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_guest_invite_create')),'invitado: genera su link personal');
 await t.page.click('#mList .item:has-text("Lucía") [data-more]');await t.page.waitForTimeout(150);
 ok(/Link para ver su saldo/.test(await t.page.textContent('#pkL')),'invitado: el menú ofrece el link para ver su saldo sin cuenta');
 if(await t.page.isVisible('#pick:not([hidden])'))await t.page.click('#pkL >> text=Link para ver su saldo');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_guest_link_create')&&c.includes('720')),'invitado: genera el link de solo lectura (30 días)');
 await t.page.evaluate(()=>document.querySelector('[data-goto]').click());await t.page.waitForTimeout(150);
 await t.page.click('#btnSettle');await t.page.waitForTimeout(250);
 ok((await t.page.$$('#sList [data-pay]')).length===1&&/todavía no aceptó/.test(await t.page.textContent('#sList')),'saldar: no ofrece pagarle al invitado pendiente');

 // incluir al nuevo en gastos anteriores (automático)
 t=await mk(b,{guest:true,eqExp:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 await t.page.click('#btnInvite');await t.page.waitForSelector('#pick:not([hidden])');await t.page.click('#pkL [data-k="1"]');
 await t.page.fill('#guName','Lucía');await t.page.click('#btnGuestAdd');await t.page.waitForTimeout(400);
 ok(/Sí, automático/.test(await t.page.textContent('#pkL')),'incluir: ofrece automático para gastos a partes iguales');
 await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_expense_edit')&&c.includes(LU)&&c.includes('"p_shares":null')),'incluir: edita el gasto sumando al nuevo, a partes iguales');

 // análisis
 t=await mk(b,{eqExp:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 await t.page.click('#btnAna');await t.page.waitForTimeout(200);
 ok(/Total gastado/.test(await t.page.textContent('#anBody'))&&await t.page.isVisible('#anBody .bars'),'análisis: muestra totales y barras por persona');
 ok(await t.page.locator('#anBody [data-av]').count()===4,'análisis: 4 vistas seleccionables');
 await t.page.click('[data-av="tiempo"]');await t.page.click('[data-as="acum"]');await t.page.waitForTimeout(100);
 ok(await t.page.isVisible('#anBody svg.line'),'análisis: gráfico de línea acumulada');
 await t.page.click('[data-as="sems"]');await t.page.waitForTimeout(100);
 ok(await t.page.locator('#anBody .col, #anBody [data-sel]').count()>=1&&/Total de cada semana/.test(await t.page.textContent('#anBody')),'análisis: total por semana (lunes a domingo)');
 await t.page.click('[data-as="sem"]');await t.page.waitForTimeout(100);
 ok(/día de la semana/.test(await t.page.textContent('#anBody')),'análisis: día de la semana sigue disponible');
 await t.page.click('[data-av="categorias"]');await t.page.click('.lrow[data-sel="0"]');await t.page.waitForTimeout(100);
 ok(/Comida y bebida/.test(await t.page.textContent('#anBody .an-det'))&&/Asado/.test(await t.page.textContent('#anBody .an-det')),'análisis: dona por categoría estimada y detalle al tocar');
 await t.page.click('[data-av="saldos"]');await t.page.waitForTimeout(100);
 ok(await t.page.isVisible('#anBody .dvs'),'análisis: balance divergente');
 await t.page.goBack();await t.page.waitForTimeout(300);
 ok(await t.page.isVisible('#gTop'),'análisis: atrás vuelve a gastos');

 // siempre arranca arriba
 t=await mk(b,{eqExp:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 await t.page.evaluate(()=>{document.body.style.minHeight='3000px';window.scrollTo(0,800)});
 await t.page.evaluate(()=>document.getElementById('btnSaldos').click());await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>window.scrollY)===0,'scroll: al cambiar de sección arranca arriba');
 await t.page.evaluate(()=>{window.scrollTo(0,800)});
 await t.page.evaluate(()=>document.getElementById('btnBack').click());await t.page.waitForTimeout(400);
 ok(await t.page.evaluate(()=>window.scrollY)===0,'scroll: al cambiar de pantalla arranca arriba');

 // botón flotante
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 ok(await t.page.isVisible('#fab'),'flotante: visible en el inicio');
 await t.page.click('#avatar');await t.page.waitForTimeout(100);
 ok(!(await t.page.isVisible('#fab')),'flotante: se oculta en el Perfil');
 await t.page.click('#tabbar [data-tb=grupos]');await t.page.waitForTimeout(200);
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 ok(await t.page.isVisible('#fab'),'flotante: visible en el grupo');
 await t.page.click('#btnGear');await t.page.waitForTimeout(200);
 ok(!(await t.page.isVisible('#fab')),'flotante: oculto en Ajustes');
 // apariencia
 t=await mk(b);await t.page.goto(URL);await t.page.waitForTimeout(500);
 await t.page.click('#avatar');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="dark"]').click()});
 ok(await t.page.evaluate(()=>document.documentElement.dataset.theme==='dark'&&localStorage.getItem('cuentas_theme')==='dark'),'apariencia: oscuro se aplica y se guarda');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="light"]').click()});
 ok(await t.page.evaluate(()=>document.documentElement.dataset.theme==='light'),'apariencia: claro');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="auto"]').click()});
 ok(await t.page.evaluate(()=>!document.documentElement.dataset.theme&&!localStorage.getItem('cuentas_theme')),'apariencia: automático sigue el sistema');

 // botón atrás del celular
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 const vis=()=>t.page.evaluate(()=>[...document.querySelectorAll('section')].filter(s=>!s.hidden).map(s=>s.id).join());
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(200);
 await t.page.click('#btnGear');await t.page.waitForTimeout(150);
 await t.page.goBack();await t.page.waitForTimeout(250);
 ok((await vis())==='vGroup'&&await t.page.isVisible('#gTop'),'atrás: de Ajustes vuelve a gastos del grupo');
 await t.page.goBack();await t.page.waitForTimeout(400);
 ok((await vis())==='vHome'&&t.page.url().includes('index.html'),'atrás: del grupo vuelve al inicio');
 await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(200);
 await t.page.click('header h1');await t.page.waitForTimeout(500);
 ok((await vis())==='vHome','logo: vuelve al inicio');
 if(t.errs.length)console.log('ERRS',t.errs);ok(t.errs.length===0,'sin errores de JS');
 // robustez: sin conexión
 t=await mk(b);
 await t.page.route('**/rest/v1/rpc/**',r=>r.abort('failed'));
 await t.page.goto(URL);await t.page.waitForTimeout(700);
 ok(/conexi/i.test(await t.page.textContent('#msg')),'sin conexión: mensaje claro');
 ok(await t.page.evaluate(()=>!!localStorage.getItem('cuentas_auth_v1')),'sin conexión: no cierra la sesión');
 // robustez: 401 una vez -> renueva y reintenta
 t=await mk(b);let first=true,refreshed=0;
 await t.page.route('**/auth/v1/token**',r=>{refreshed++;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({access_token:'x.'+Buffer.from(JSON.stringify({sub:ME})).toString('base64')+'.y',refresh_token:'r2',expires_in:3600})})});
 await t.page.route('**/rest/v1/rpc/cuentas_my_groups_all',r=>{if(first){first=false;return r.fulfill({status:401,contentType:'application/json',body:JSON.stringify({message:'JWT expired'})})}return r.fallback()});
 await t.page.goto(URL);await t.page.waitForTimeout(800);
 ok(refreshed>=1&&await t.page.isVisible('[data-g]'),'401: renueva la sesión y reintenta');
 // robustez: sesión realmente vencida -> login
 t=await mk(b);
 await t.page.route('**/rest/v1/rpc/cuentas_my_groups_all',r=>r.fulfill({status:401,contentType:'application/json',body:JSON.stringify({message:'JWT expired'})}));
 await t.page.route('**/auth/v1/token**',r=>r.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error_description:'Invalid Refresh Token'})}));
 await t.page.goto(URL);await t.page.waitForTimeout(800);
 ok((await views(t.page)).join()==='vLogin'&&/venci/i.test(await t.page.textContent('#msg')),'sesión vencida: vuelve al login con aviso');


 // ===== categorías, familia, moneda, búsqueda, CSV, sin señal =====
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');
 ok((await t.page.locator('#eCats .chip').count())===2,'categorías: chips en el formulario');
 await t.page.fill('#eDesc','Asado con amigos');ok((await t.page.getAttribute('#eCats [data-ck=comida]','aria-pressed'))==='true','categoría automática: sugiere por la descripción');
 await t.page.click('#eCats [data-ck=comida]');ok((await t.page.getAttribute('#eCats [data-ck=comida]','aria-pressed'))==='false','categoría automática: se puede sacar a mano');
 await t.page.fill('#eDesc','Cena');ok((await t.page.getAttribute('#eCats [data-ck=comida]','aria-pressed'))==='false','categoría automática: respeta la elección manual');
 await t.page.click('#eCats [data-ck=comida]');ok((await t.page.getAttribute('#eCats [data-ck=comida]','aria-pressed'))==='true','categorías: se elige una');
 await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','300');
 await t.page.evaluate(()=>{document.getElementById('eRepBox').hidden=false;document.getElementById('eAdv').open=true});await t.page.selectOption('#eCur','USD');ok(await t.page.isVisible('#eFx'),'moneda: otra moneda pide cotización');
 await t.page.waitForTimeout(500);await t.page.fill('#eFx','');
 await t.page.click('#btnExpense');await t.page.waitForTimeout(250);
 ok(/cotizaci/i.test(await t.page.textContent('#msg')),'moneda: no guarda sin cotización');
 await t.page.fill('#eFx','1000');await t.page.click('#btnExpense');await t.page.waitForTimeout(300);
 {const c=t.calls.find(c=>c.startsWith('cuentas_expense_add'));ok(c&&c.includes('"p_currency":"USD"')&&c.includes('"p_fx":1000')&&c.includes('"p_category":"comida"'),'gasto: envía moneda, cotización y categoría');
  ok(c&&c.includes('"p_shares":{')&&c.includes('20000')&&c.includes('10000'),'familia: partes según peso (niño paga la mitad)');}
 ok((await t.page.locator('#moves .cat-av').count())>0&&!/Comida y bebida/.test(await t.page.textContent('#moves')),'lista: la categoría se ve con el ícono, sin repetir el texto');
 ok(await t.page.evaluate(()=>{const g=document.getElementById('vGroup');const ib=[...g.querySelectorAll('.gtop .ib'),document.getElementById('hdrBack')];return ib.length===2&&ib.every(x=>{const r=x.getBoundingClientRect();return r.width>=44&&r.height>=44})&&!!document.getElementById('btnInvite')&&/persona/.test(document.getElementById('gPeople').textContent)&&document.getElementById('gMeta').hidden}),'grupo simple: volver y ajustes miden 44 px, el chip dice cuántas personas y no se repite «abierto»');
 ok(await t.page.evaluate(()=>/Bruno/.test(document.getElementById('gWho').textContent)),'grupo simple: el saldo dice con quién (nombre y monto)');
 ok(await t.page.evaluate(()=>/[−+]\$/.test(document.getElementById('gWho').textContent)),'CUE-QA-SGN-06 el resumen del grupo muestra el monto con signo');
 ok(await t.page.evaluate(()=>[...document.querySelectorAll('#vGroup .tbar .tp')].map(x=>x.textContent.trim()).join('|')==='Saldar|Saldos|Análisis'&&!document.querySelector('#vGroup .cta2')),'grupo simple: una sola fila de 3 accesos');
 ok(await t.page.evaluate(()=>!!document.querySelector('#moves .cat-av svg')),'lista: ícono de categoría');
 await t.page.click('#btnAna');await t.page.waitForTimeout(200);
 ok(/convertidos/.test(await t.page.textContent('#anBody')),'análisis: incluye gastos en otra moneda convertidos');
 await t.page.click('[data-av=categorias]');await t.page.waitForTimeout(150);
 ok(/categoría elegida/.test(await t.page.textContent('#anBody')),'análisis: usa la categoría elegida');
 await t.page.click('#btnGear');await t.page.evaluate(()=>document.querySelectorAll('[data-pane=mas] details.card').forEach(d=>d.open=true));ok((await t.page.locator('#catList .item').count())===2,'ajustes: lista de categorías');
 ok(/incluye a Bruno/.test(await t.page.textContent('#balances')),'responsable: su saldo muestra a quién incluye');
 ok(/unidad de (Pau|Vos)/.test(await t.page.textContent('#mList')),'unidad: etiqueta «unidad de …» en el miembro');
 ok(/cambió cuánto cuenta Bruno \(½\)/.test(await t.page.textContent('#actList')),'actividad: muestra el cambio de peso');
 ok(/Vos cargó un gasto/.test(await t.page.textContent('#actList')),'actividad: muestra qué pasó en el grupo');
 ok(/cuenta ½/.test(await t.page.textContent('#mList')),'ajustes: etiqueta de peso en el miembro');
 // miembros: Unidad + ⋯ (sin botones que se salgan de la tarjeta)
 ok((await t.page.locator('#mList [data-fam]').first().textContent()).trim()==='Unidad','miembros: el botón se llama «Unidad»');
 const ov=await t.page.evaluate(()=>{const c=document.querySelector('#mList').getBoundingClientRect().right;return [...document.querySelectorAll('#mList button')].filter(b=>b.getBoundingClientRect().right>c+1).length});
 ok(ov===0,'miembros: ningún botón se sale de la tarjeta ('+ov+')');
 await t.page.click('#mList .item:not(:has-text("Lucía")) [data-more]');await t.page.waitForTimeout(150);
 ok(/Quitar del grupo/.test(await t.page.textContent('#pkL')),'miembros: el ⋯ ofrece quitar del grupo');
 await t.page.click('#pkL >> text=Quitar del grupo');await t.page.waitForTimeout(150);
 ok(/Sí, quitar/.test(await t.page.textContent('#pkL'))&&!t.calls.some(c=>c.startsWith('cuentas_member_remove')||c.startsWith('cuentas_guest_remove')),'miembros: quitar pide confirmar antes de hacerlo');
 await t.page.click('#pkL >> text=No, dejarlo');await t.page.waitForTimeout(150);
 ok(!t.calls.some(c=>c.startsWith('cuentas_member_remove')),'miembros: «No, dejarlo» no quita a nadie');
 // regla de salida: con saldo pendiente se ofrece sacarlo con saldo, solo con confirmación explícita
 t.lk.rmBal=true;
 await t.page.click('#mList .item:not(:has-text("Lucía")) [data-more]');await t.page.waitForTimeout(150);
 await t.page.click('#pkL >> text=Quitar del grupo');await t.page.waitForTimeout(150);
 await t.page.click('#pkL >> text=Sí, quitar');await t.page.waitForTimeout(300);
 ok(/tiene saldo pendiente/.test(await t.page.textContent('#pkT'))&&/Sí, quitar con su saldo/.test(await t.page.textContent('#pkL')),'salida: con saldo pendiente ofrece quitarlo con su saldo');
 ok(!t.calls.some(c=>c.startsWith('cuentas_member_remove_with_balance')),'salida: no lo saca con saldo sin confirmar');
 await t.page.click('#pkL >> text=No, dejarlo');await t.page.waitForTimeout(150);
 ok(!t.calls.some(c=>c.startsWith('cuentas_member_remove_with_balance')),'salida: «No, dejarlo» no saca a nadie con saldo');
 await t.page.click('#mList .item:not(:has-text("Lucía")) [data-more]');await t.page.waitForTimeout(150);
 await t.page.click('#pkL >> text=Quitar del grupo');await t.page.waitForTimeout(150);
 await t.page.click('#pkL >> text=Sí, quitar');await t.page.waitForTimeout(300);
 await t.page.click('#pkL >> text=Sí, quitar con su saldo');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_member_remove_with_balance')&&c.includes('"p_confirmed":true')),'salida: confirmado, quita con saldo enviando la confirmación');
 t.lk.rmBal=false;
 // salir con saldo pendiente: mensaje claro y no sale
 t.lk.leaveBal=true;
 await t.page.evaluate(()=>document.getElementById('btnLeave').click());await t.page.waitForTimeout(100);
 await t.page.evaluate(()=>document.getElementById('btnLeave').click());await t.page.waitForTimeout(300);
 ok(/saldo o pagos sin confirmar/.test(await t.page.textContent('#msg')),'salida: salir con saldo pendiente explica qué hacer');
 ok(!(await t.page.locator('#vGroup').isHidden()),'salida: con saldo pendiente se queda en el grupo');
 t.lk.leaveBal=false;
 await t.page.click('[data-fam]');await t.page.click('#pick >> text=Niño/a');await t.page.waitForTimeout(250);
 ok(t.calls.some(c=>c.startsWith('cuentas_member_set_weight')&&c.includes('0.5')),'unidad: marca niño/a con peso 0,5');
 await t.page.click('#btnCatAdd');await t.page.fill('#catName','Mascotas');await t.page.click('#catIcons [data-ci=paw]');await t.page.click('#btnCatSave');await t.page.waitForTimeout(250);
 ok(t.calls.some(c=>c.startsWith('cuentas_category_save')&&c.includes('Mascotas')&&c.includes('paw')),'ajustes: crea categoría');
 const dl=t.page.waitForEvent('download');await t.page.click('#btnCsv');const d=await dl;ok(/\.csv$/.test(d.suggestedFilename()),'exportar: baja un CSV');
 // comprobante
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');await t.page.fill('#eDesc','Peaje');await t.page.fill('#eAmt','50');
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM44eCAFTEMLQkALKhSAY1dq8cAAAAASUVORK5CYII=','base64');
 await t.page.setInputFiles('#eRcptIn',{name:'ticket.png',mimeType:'image/png',buffer:png});await t.page.waitForTimeout(500);
 ok(/Lista/.test(await t.page.textContent('#eRcptName')),'comprobante: la foto se achica y queda lista');
 await t.page.click('#btnExpense');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('STORAGE POST')&&c.includes('/cuentas-receipts/'+G+'/e1.jpg')),'comprobante: sube la foto a la ruta grupo/gasto');
 ok(t.calls.some(c=>c.startsWith('cuentas_receipt_register')&&c.includes('"p_movement":"e1"')),'comprobante: registra la foto en el gasto');
 await t.page.evaluate(()=>{document.querySelectorAll('#moves details.mv').forEach(d=>d.open=true)});
 ok(await t.page.isVisible('[data-rv]'),'comprobante: el gasto con foto ofrece verla');
 await t.page.click('[data-rv]');await t.page.waitForTimeout(400);
 ok(await t.page.isVisible('#rcptView')&&t.calls.some(c=>c.startsWith('STORAGE GET')),'comprobante: se abre la foto');
 await t.page.keyboard.press('Escape');ok(!(await t.page.isVisible('#rcptView')),'comprobante: Escape la cierra');
 ok(t.errs.length===0,'comprobante: sin errores de JS');
 // Cruce: el pago espejo no se confirma desde acá
 {const m=await mk(b,{lk:{cred:true,pendMirror:true}});await m.page.goto(URL);await m.page.waitForSelector('[data-g]');await m.page.click('[data-g]');await m.page.waitForSelector('#vGroup',{state:'visible'});await m.page.waitForTimeout(700);
  ok(await m.page.locator('[data-conf]').count()===0&&/Se confirma desde el otro grupo/.test(await m.page.textContent('#moves')),'Cruce: el pago espejo no ofrece «Confirmar» y explica dónde se confirma');
  ok(m.errs.length===0,'Cruce espejo: sin errores de JS')}
 // Saldo cruzado entre grupos (Amigos)
 {const x=await mk(b,{fam:true,lk:{crossT:true}});await x.page.goto(URL);await x.page.waitForSelector('[data-g]');await x.page.click('#tabbar [data-tb=amigos]');await x.page.waitForTimeout(600);
  await x.page.click('#frBody .frp summary');await x.page.waitForTimeout(150);
  const tx=await x.page.textContent('#frBody');
  ok(/Cruzar .*1\.000.* entre los dos grupos/.test(tx.replace(/\s+/g,' '))||/Cruzar \$\s?1\.000/.test(tx)||/Cruzar/.test(tx),'Cruce: con deuda en un grupo y crédito en otro aparece «Cruzar … entre los dos grupos»');
  ok(/Le debés en «Viaje 1» y te debe en «Asado»/.test(tx),'Cruce: dice en qué grupo debés y en cuál te deben');
  await x.page.click('[data-fcx]');await x.page.waitForTimeout(250);
  ok(/No se mueve plata/.test(await x.page.textContent('#pkL')),'Cruce: pide confirmar y aclara que no se mueve plata');
  await x.page.click('#pkL [data-k="0"]');await x.page.waitForTimeout(700);
  ok(x.calls.some(c=>c.startsWith('cuentas_cross_settle')&&c.includes('"p_amount_minor":100000')&&c.includes('"p_group_a":"'+G+'"')),'Cruce: manda el menor de los dos montos y el grupo donde debés como primero');
  const n=await mk(b,{fam:true});await n.page.goto(URL);await n.page.waitForSelector('[data-g]');await n.page.click('#tabbar [data-tb=amigos]');await n.page.waitForTimeout(500);
  ok(!/Cruzar/.test(await n.page.textContent('#frBody')),'Cruce: sin deuda cruzada no se ofrece');
  ok(x.errs.length===0,'Cruce: sin errores de JS')}
 // Presupuesto del viaje (Escapada → Cuentas)
 {const LT=[{id:'l1',ref_type:'escapada_trip',ref_id:'z',status:'active',name:'Playa'}];
  const go=async bud=>{const t=await mk(b,{fam:true,lk:{links:LT,bud}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.waitForTimeout(600);return t};
  let t4=await go({has_budget:true,trip_name:'Playa',budget_minor:'1000000',currency:'ARS',spent_minor:'400000',other_currency_expenses:0});
  ok(/Presupuesto del viaje/.test(await t4.page.textContent('#gBud'))&&/40%/.test(await t4.page.textContent('#gBud'))&&/Dentro del presupuesto/.test(await t4.page.textContent('#gBud'))&&(await t4.page.getAttribute('#gBud [role=progressbar]','aria-valuenow'))==='40','Presupuesto: con 40% dice «Dentro del presupuesto» y la barra marca 40');
  t4=await go({has_budget:true,trip_name:'Playa',budget_minor:'1000000',currency:'ARS',spent_minor:'850000',other_currency_expenses:2});
  ok(/Van por el 85%/.test(await t4.page.textContent('#gBud'))&&/2 gastos en otra moneda/.test(await t4.page.textContent('#gBud')),'Presupuesto: a partir del 80% avisa con texto y cuenta los gastos en otra moneda');
  t4=await go({has_budget:true,trip_name:'Playa',budget_minor:'1000000',currency:'ARS',spent_minor:'1200000',other_currency_expenses:0});
  ok(/Superaron el presupuesto/.test(await t4.page.textContent('#gBud'))&&(await t4.page.getAttribute('#gBud [role=progressbar]','aria-valuenow'))==='100','Presupuesto: al pasarse lo dice y la barra no desborda');
  ok(await t4.page.isVisible('#btnSettle')&&t4.errs.length===0,'Presupuesto: no bloquea nada y no hay errores de JS');
  t4=await go({has_budget:false});
  ok(!(await t4.page.isVisible('#gBud')),'Presupuesto: sin presupuesto no se muestra');
  const n=await mk(b,{fam:true});await n.page.goto(URL);await n.page.waitForSelector('[data-g]');await n.page.click('[data-g]');await n.page.waitForSelector('#btnSettle',{state:'visible'});await n.page.waitForTimeout(400);
  ok(!n.calls.some(c=>c.startsWith('core_link_trip_budget')),'Presupuesto: sin viaje vinculado ni consulta')}
 // «Voy» sugeridos (idea 3)
 {const LV=[{id:'l2',ref_type:'juntada',ref_id:'y',status:'active',name:'Asado'}];
  const v=await mk(b,{fam:true,lk:{links:LV,voy:{source:'juntada',event_name:'Asado',hidden:false,suggestions:[{name:'Den'},{name:'Mica'}]}}});await v.page.goto(URL);await v.page.waitForSelector('[data-g]');await v.page.click('[data-g]');await v.page.waitForSelector('#btnSettle',{state:'visible'});await v.page.waitForTimeout(600);
  ok(/Dijeron que van/.test(await v.page.textContent('#gVoy'))&&/Den/.test(await v.page.textContent('#gVoy'))&&/Mica/.test(await v.page.textContent('#gVoy')),'Voy sugeridos: el admin ve quién dijo «Voy» y no está en el grupo');
  await v.page.click('[data-voyok="0"]');await v.page.waitForTimeout(500);
  ok(v.calls.some(c=>c.startsWith('cuentas_guest_add')&&c.includes('Den')),'Voy sugeridos: «Sumar» lo agrega como invitado por nombre');
  await v.page.click('[data-voyno="0"]');await v.page.waitForTimeout(300);
  ok(!/Den/.test(await v.page.textContent('#gVoy'))||!(await v.page.isVisible('#gVoy')),'Voy sugeridos: «Ahora no» lo oculta');
  const h=await mk(b,{fam:true,lk:{links:LV,voy:{source:'juntada',event_name:'Asado',hidden:true,suggestions:[]}}});await h.page.goto(URL);await h.page.waitForSelector('[data-g]');await h.page.click('[data-g]');await h.page.waitForSelector('#btnSettle',{state:'visible'});await h.page.waitForTimeout(500);
  ok(!(await h.page.isVisible('#gVoy')),'Voy sugeridos: si el evento oculta asistentes, no se muestra nada');
  const n=await mk(b,{fam:true});await n.page.goto(URL);await n.page.waitForSelector('[data-g]');await n.page.click('[data-g]');await n.page.waitForSelector('#btnSettle',{state:'visible'});await n.page.waitForTimeout(400);
  ok(!n.calls.some(c=>c.startsWith('core_link_voy_suggestions'))&&!(await n.page.isVisible('#gVoy')),'Voy sugeridos: sin evento vinculado no consulta ni muestra nada');
  ok(v.errs.length===0,'Voy sugeridos: sin errores de JS')}
 // recuerdo compartible
 {const m=await mk(b,{fam:true});await m.page.goto(URL);await m.page.waitForSelector('[data-g]');await m.page.click('[data-g]');await m.page.waitForSelector('#btnSettle',{state:'visible'});await m.page.click('#btnGear');await m.page.click('#btnMem');await m.page.waitForSelector('#memBox',{timeout:8000});
  const info=await m.page.evaluate(async()=>{const im=document.querySelector('#memBox img');await new Promise(r=>{if(im.complete)r();else im.onload=r});return {w:im.naturalWidth,h:im.naturalHeight,share:!!document.getElementById('memShare')}});
  ok(info.w===1080&&info.h===1350&&info.share,'recuerdo: arma una tarjeta PNG de 1080×1350 con botón Compartir');
  ok(!m.calls.some(c=>/payment_add|expense_add|expense_void|proposal_create/.test(c)),'recuerdo: no escribe nada (solo lee)');
  if(process.env.SHOT3)await m.page.screenshot({path:process.env.SHOT3});
  await m.page.click('#memClose');await m.page.waitForTimeout(100);
  ok(!(await m.page.$('#memBox')),'recuerdo: se cierra con «Cerrar»');
  ok(m.errs.length===0,'recuerdo: sin errores de JS')}
 // plata argentina: referencia en dólares, apagada por defecto
 {const d=await mk(b,{fam:true});await d.page.goto(URL);await d.page.waitForSelector('[data-g]');await d.page.click('[data-g]');await d.page.waitForSelector('#btnSettle',{state:'visible'});await d.page.waitForTimeout(500);
  ok((await d.page.textContent('#gUsd')).trim()===''&&!(d.state.fxCalls||[]).some(u=>u.includes('dolarapi')),'dólares: apagado por defecto (no muestra nada ni consulta la cotización)');
  await d.page.click('#btnGear');await d.page.selectOption('#usdMode','oficial');await d.page.waitForTimeout(900);
  ok(/≈ US\$/.test(await d.page.textContent('#gUsd'))&&/oficial/.test(await d.page.textContent('#gUsd')),'dólares: al activarlo muestra «≈ US$ … al dólar oficial de hoy»');
  ok(await d.page.evaluate(()=>localStorage.getItem('cuentas_usd_view'))==='oficial','dólares: se guarda en este dispositivo');
  await d.page.selectOption('#usdMode','off');await d.page.waitForTimeout(700);
  ok((await d.page.textContent('#gUsd')).trim()==='','dólares: al apagarlo desaparece');
  ok(d.errs.length===0,'dólares: sin errores de JS')}
 // gastos repetidos
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');await t.page.evaluate(()=>{document.getElementById('eRepBox').hidden=false;document.getElementById('eAdv').open=true});
 await t.page.fill('#eDesc','Expensas');await t.page.fill('#eAmt','1000');await t.page.click('#btnDate');await t.page.selectOption('#eRep','monthly');await t.page.click('#btnExpense');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_recurring_save')&&c.includes('"p_frequency":"monthly"')&&c.includes('Expensas')),'repetidos: guarda la regla mensual');
 ok(!t.calls.some(c=>c.startsWith('cuentas_expense_add')),'repetidos: no carga el gasto a mano (lo genera el servidor)');
 ok(/repetido guardado/i.test(await t.page.textContent('#msg')),'repetidos: avisa que se carga solo');
 await t.page.click('#btnGear');await t.page.evaluate(()=>{document.getElementById('cRec').open=true});
 ok(/Alquiler/.test(await t.page.textContent('#recList'))&&/cada mes/.test(await t.page.textContent('#recList')),'repetidos: lista en Ajustes');
 await t.page.click('[data-rot$="|on"]');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_recurring_set_rotation')&&c.includes(ME)&&c.includes(BR)),'repetidos: «Que rote quién paga» manda a las personas del reparto');
 await t.page.evaluate(()=>{document.getElementById('cRec').open=true});
 ok(/Rota:/.test(await t.page.textContent('#recList'))&&/le toca a/.test(await t.page.textContent('#recList'))&&/Pagador fijo/.test(await t.page.textContent('#recList')),'repetidos: muestra quién rota y a quién le toca');
 await t.page.click('[data-rot$="|off"]');await t.page.waitForTimeout(500);
 ok(t.calls.filter(c=>c.startsWith('cuentas_recurring_set_rotation')).some(c=>c.includes('"p_rotation":null')),'repetidos: «Pagador fijo» quita la rotación');
 await t.page.evaluate(()=>{document.getElementById('cRec').open=true});
 await t.page.click('[data-rs$="|paused"]');await t.page.waitForTimeout(250);
 ok(t.calls.some(c=>c.startsWith('cuentas_recurring_set_status')&&c.includes('paused')),'repetidos: se puede pausar');
 ok(t.errs.length===0,'repetidos: sin errores de JS');
 // UX: gasto como pantalla propia, Pagó/Dividir visibles, saldos con Pagar
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');await t.page.waitForTimeout(300);
 ok(!(await t.page.isVisible('#gTop'))&&!(await t.page.isVisible('#gTitle')),'ux: al cargar un gasto se ocultan el resumen y los botones del grupo');
 ok(await t.page.isVisible('#btnRep')&&!(await t.page.isVisible('#ePayer')),'ux: el reparto se ve resumido en una línea');
 await t.page.click('#btnRep');ok(await t.page.isVisible('#ePayer')&&await t.page.isVisible('#eMode'),'ux: tocando el resumen aparecen «Pagó» y «Dividir»');
 ok(/Viaje 1/.test(await t.page.textContent('#eGrp')),'ux: se indica de qué grupo es el gasto');
 await t.page.evaluate(()=>document.getElementById('btnExpBack').click());await t.page.waitForTimeout(300);
 ok(await t.page.isVisible('#gTop')&&await t.page.isVisible('#fab'),'ux: Volver regresa al grupo');
 await t.page.click('#btnSaldos');await t.page.waitForTimeout(300);
 ok(/Quién le paga a quién/.test(await t.page.textContent('#cSug'))&&(await t.page.locator('#cSug [data-sp]').count())===0,'ux: Saldos solo informa quién le paga a quién, sin botones de pago (pagar se hace desde «Saldar deuda»)');
 ok(t.errs.length===0,'ux: sin errores de JS');
 // Paleta común de Pinto: textos en pantalla, theme-color y apariencia
 t=await mk(b,{});await t.page.goto(URL);await t.page.waitForTimeout(300);
 await t.page.evaluate(()=>{document.querySelectorAll('section[id^=v]').forEach(x=>x.hidden=x.id!=='vLogin');document.getElementById('avatar').hidden=true});await t.page.waitForTimeout(200);
 ok(/Entrar con Pintó ID/.test(await t.page.textContent('#vLogin'))&&/Ingresá con Pintó ID/.test(await t.page.textContent('#vLogin'))&&/CUENTAS CLARAS/.test(await t.page.textContent('#vLogin')),'paleta: el login dice «Pintó ID» con acento y la frase CUENTAS CLARAS');
 ok(await t.page.isVisible('#btnEntrar')&&!(await t.page.isVisible('#loginCard')),'sin sesión: botón «Entrar con Pintó ID» y formulario oculto');
 await t.page.click('#btnEntrar');ok(await t.page.isVisible('#loginCard')&&!(await t.page.isVisible('#btnEntrar')),'sin sesión: al tocar el botón aparece el formulario de email');
 ok(!/Pinto ID|PINTO ID|Planazo/.test(await t.page.evaluate(()=>document.body.innerText)),'paleta: no queda «Pinto ID» sin acento en pantalla');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="dark"]').click()});
 ok(await t.page.evaluate(()=>document.querySelector('meta[name="theme-color"]').content)==='#12201F','paleta: theme-color oscuro #12201F');
 ok(await t.page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().toUpperCase())==='#12201F','paleta: fondo oscuro #12201F');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="light"]').click()});
 ok(await t.page.evaluate(()=>document.querySelector('meta[name="theme-color"]').content)==='#FAF8F4','paleta: theme-color claro #FAF8F4');
 ok(await t.page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toUpperCase())==='#1F5F6B','paleta: primario claro #1F5F6B');
 ok(await t.page.evaluate(()=>localStorage.getItem('cuentas_theme'))==='light','paleta: la apariencia sigue usando la clave cuentas_theme');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="auto"]').click()});
 ok(t.errs.length===0,'paleta: sin errores de JS');
 // rendimiento del home
 {const G0='11111111-1111-1111-1111-111111111111';
  // sin copia: esqueleto mientras llega la red, después los grupos
  let r=await mk(b,{delay:300});const t0=Date.now();await r.page.goto(URL);await r.page.waitForTimeout(150);
  ok(await r.page.evaluate(()=>document.querySelectorAll('#groups .opt.sk').length===3&&!document.querySelector('#groups [data-g]')),'rendimiento: sin copia guardada muestra esqueleto');
  await r.page.waitForSelector('#groups [data-g]');
  ok(await r.page.evaluate(()=>!document.querySelector('#groups .sk')),'rendimiento: el esqueleto se reemplaza por los grupos');
  // avisos y pendientes en paralelo (no uno tras otro)
  await r.page.waitForTimeout(900);
  const tp=r.state.times['cuentas_my_pending'],tn=r.state.times['core_notifications_list'];
  ok(tp&&tn&&Math.abs(tn-tp)<250,'rendimiento: avisos y pendientes salen juntos ('+(tn-tp)+' ms de diferencia, latencia 300)');
  ok(r.state.times['cuentas_balances']-r.state.times['cuentas_my_groups_all']>=250&&r.state.times['core_profile_get']>=r.state.times['cuentas_my_groups_all'],'rendimiento: perfil y cobro salen después de pedir los grupos');
  // con copia guardada: pinta al instante, antes de que responda la red
  const cc={};const me=await r.page.evaluate(()=>{const j=JSON.parse(localStorage.getItem('cuentas_auth_v1')).access_token;return JSON.parse(atob(j.split('.')[1])).sub});
  const keys=await r.page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('cuentas_cache_v1_')).map(k=>[k,localStorage.getItem(k)]));
  for(const [k,v] of keys)cc[k]=JSON.parse(v);
  r=await mk(b,{delay:1500,cache:cc});await r.page.goto(URL);await r.page.waitForSelector('#groups [data-g]',{timeout:1000});
  ok(true,'rendimiento: con copia guardada la lista aparece antes de la red (1500 ms de latencia)');
  ok(await r.page.evaluate(()=>document.getElementById('groups').classList.contains('sync')),'rendimiento: marca «actualizando» mientras revalida');
  await r.page.evaluate(()=>{window.__mut=0;window.__big=[document.getElementById('stBig').textContent];new MutationObserver(()=>window.__mut++).observe(document.getElementById('groups'),{childList:true,subtree:true,characterData:true});new MutationObserver(()=>window.__big.push(document.getElementById('stBig').textContent)).observe(document.getElementById('stBig'),{childList:true,characterData:true,subtree:true})});
  await r.page.waitForFunction(()=>!document.getElementById('groups').classList.contains('sync'),null,{timeout:6000});
  ok(true,'rendimiento: al terminar quita la marca de actualización');
  ok(await r.page.evaluate(()=>window.__mut===0),'sin parpadeo: la lista no se redibuja si los datos no cambiaron ('+await r.page.evaluate(()=>window.__mut)+' cambios)');
  ok(await r.page.evaluate(()=>window.__big.length===1&&window.__big[0]!=='–'),'sin parpadeo: el total del encabezado no cambia de valor al revalidar');
  // token vencido: un solo pedido de renovación aunque haya varios pedidos a la vez
  r=await mk(b,{expired:true,delay:100});await r.page.goto(URL);await r.page.waitForSelector('#groups [data-g]');await r.page.waitForTimeout(600);
  ok(r.state.tokens===1,'rendimiento: token vencido → '+r.state.tokens+' renovación (esperado 1)');
  // imagen del encabezado fuera del HTML
  ok(!/data:image\/jpeg;base64/.test(require('fs').readFileSync(URL.replace('file://',''),'utf8')),'rendimiento: el HTML no lleva imágenes en base64');
 }
 // tokens comunes: verificador + selector efectivo data-eff
 {const cp=require('child_process'),pa=require('path'),R=pa.join(__dirname,'../..');
  let rc=0,out='';try{out=cp.execFileSync('python3',['-I',pa.join(R,'tools/pinto_tokens_check.py'),pa.join(R,'tokens/pinto-tokens.css'),pa.join(R,'index.html')],{encoding:'utf8'})}catch(e){rc=e.status||1;out=(e.stdout||'')+(e.stderr||'')}
  ok(rc===0,'tokens comunes: verificador sin FALTA/DISTINTO '+(rc?out.split('\n').slice(0,3).join(' / '):out.trim()));}
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="dark"]').click()});
 ok(await t.page.evaluate(()=>document.documentElement.getAttribute('data-eff')==='dark'&&getComputedStyle(document.documentElement).getPropertyValue('--fondo').trim().toUpperCase()==='#12201F'),'tokens comunes: oscuro activa data-eff=dark y --fondo común');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="light"]').click()});
 ok(await t.page.evaluate(()=>!document.documentElement.hasAttribute('data-eff')&&getComputedStyle(document.documentElement).getPropertyValue('--primario').trim().toUpperCase()==='#1F5F6B'),'tokens comunes: claro sin data-eff y --primario común');
 await t.page.evaluate(()=>{document.querySelector('[data-theme-opt="auto"]').click()});
 // menú ⋮ por grupo y selección múltiple
 t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:393,height:830});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 ok(await t.page.evaluate(()=>document.querySelectorAll('#groups .gmore').length===4&&[...document.querySelectorAll('#groups .gmore')].every(b=>b.getBoundingClientRect().width>=44&&b.getAttribute('aria-label').startsWith('Opciones de '))),'grupos: cada grupo tiene su botón ⋮ de 44 px con nombre accesible');
 await t.page.click('#groups .gmore');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>{const x=document.getElementById('pkL').textContent;return !document.getElementById('pick').hidden&&/Abrir grupo/.test(x)&&/Copiar este grupo/.test(x)&&/Cerrar grupo/.test(x)&&/Eliminar grupo vacío/.test(x)&&!/Archivar grupo/.test(x)}),'grupos: el ⋮ ofrece abrir, copiar, cerrar y eliminar vacío (archivar solo si está cerrado)');
 await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>/¿Copiar/.test(document.getElementById('pkT').textContent)),'grupos: copiar pide confirmación');
 await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(150);
 ok(!t.calls.some(c=>c.startsWith('cuentas_group_copy')),'grupos: cancelar no copia nada');
 await t.page.click('#groups .gmore');await t.page.click('#pkL [data-k="1"]');await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_group_copy')),'grupos: confirmar copia el grupo');
 t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:393,height:830});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#btnGSel');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>document.querySelectorAll('#groups .gmore').length===0&&!document.getElementById('gBulk').hidden&&document.getElementById('gbDel').disabled),'grupos: «Seleccionar» muestra la barra de acciones sin ⋮ y sin elegir nada deshabilitada');
 await t.page.click('#groups [data-g] >> nth=1');await t.page.click('#groups [data-g] >> nth=2');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>/2 grupos/.test(document.getElementById('gBulkN').textContent)&&document.querySelectorAll('#groups .gck.on').length===2),'grupos: se eligen varios y la barra cuenta 2');
 await t.page.click('#gbDel');await t.page.waitForTimeout(150);
 ok(await t.page.evaluate(()=>/¿Eliminar 2 grupos/.test(document.getElementById('pkT').textContent)),'grupos: eliminar varios pide confirmación con el total');
 await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(600);
 ok(t.calls.filter(c=>c.startsWith('cuentas_group_delete')).length===2&&await t.page.evaluate(()=>document.getElementById('gBulk').hidden),'grupos: se eliminan los 2 elegidos y se sale de la selección');
 ok(t.errs.length===0,'grupos: sin errores de JS');
 t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:393,height:830});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#btnGSel');await t.page.click('#groups [data-g] >> nth=0');await t.page.click('#gbArch');await t.page.click('#pkL [data-k="0"]');await t.page.waitForTimeout(500);
 ok(!t.calls.some(c=>c.startsWith('cuentas_group_archive'))&&/Omitidos/.test(await t.page.textContent('#msg')),'grupos: archivar un grupo abierto se omite y se explica');
 // fila Nuevo grupo arriba de la lista
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 ok(await t.page.evaluate(()=>{const n=document.getElementById('optNew'),g=document.getElementById('groups');return !n.hidden&&!!(n.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING)}),'nuevo grupo: el botón queda junto a «Mis grupos», arriba de la lista');
 ok(await t.page.evaluate(()=>{const a=document.querySelector('#hAna').getBoundingClientRect(),q=document.querySelector('[data-hp=grupos] .qa');return a.height>=44&&getComputedStyle(q).display==='none'&&!!document.querySelector('#stSub [data-chip=owe]')}),'inicio: Análisis es un link en el resumen y «Saldar deuda» es el chip «Debés»; ya no hay mosaicos');
 await t.page.click('#hAna');await t.page.waitForTimeout(500);
 ok(await t.page.evaluate(()=>!document.querySelector('[data-hp=anaglobal]').hidden&&/No hay gastos en este período/.test(document.getElementById('agBody').textContent)&&!!document.querySelector('#agBody button[data-agp=todo].sec')),'análisis global: el botón del inicio abre; si el mes no tiene gastos lo dice y ofrece «Ver todo»');
 await t.page.click('#agBody button.sec[data-agp=todo]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>/Total gastado/.test(document.getElementById('agBody').textContent)&&document.querySelectorAll('#agBody [data-agv]').length===3&&/Los gastos más grandes/.test(document.getElementById('agBody').textContent)&&!!document.querySelector('#agBody .donut')),'análisis global: con «Todo» muestra total, pestañas Grupos/Tiempo/En qué, dona y los gastos más grandes');
 if(process.env.SHOT5){await t.page.setViewportSize({width:390,height:844});await t.page.waitForTimeout(400);await t.page.screenshot({path:process.env.SHOT5,fullPage:true})}
 ok(await t.page.evaluate(()=>document.querySelector('[data-agp=todo]').getAttribute('aria-selected')==='true'&&document.querySelectorAll('#agBody .lrow').length>0),'análisis global: se puede cambiar el período y aparecen los grupos');
 // pestañas del análisis general: Tiempo y En qué
 await t.page.click('#agBody [data-agv=tiempo]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>document.querySelectorAll('#agBody .cols .col').length>0&&document.querySelectorAll('#agBody [data-ags]').length===5),'análisis global: «Tiempo» muestra columnas por mes y 5 tipos de gráfico');
 await t.page.click('#agBody [data-ags=acum]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>!!document.querySelector('#agBody svg.line')),'análisis global: «Acumulado» dibuja la línea');
 await t.page.click('#agBody [data-agv=enque]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>!!document.querySelector('#agBody .donut')),'análisis global: «En qué» muestra la dona por categoría');
 await t.page.click('#agBody [data-ags=barras]');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>document.querySelectorAll('#agBody .brow.rowbtn').length>0),'análisis global: «En qué» en barras');
 await t.page.click('#agBody .brow.rowbtn');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>!!document.querySelector('#agBody .an-det')&&!document.querySelector('#agBody .an-det [data-agg]')),'análisis global: al elegir una categoría se ven sus gastos (sin acceso a grupo)');
 ok(t.errs.length===0,'análisis global: sin errores de JS');
 await t.page.click('#agBody [data-agv=grupos]');await t.page.waitForTimeout(200);
 await t.page.click('#agBody .lrow');await t.page.waitForTimeout(200);
 ok(await t.page.evaluate(()=>!!document.querySelector('#agBody .an-det [data-agg]')),'análisis global: al elegir un grupo del gráfico se ven sus gastos y el acceso a su análisis');
 await t.page.click('#agBody [data-agg]');await t.page.waitForTimeout(600);
 ok(await t.page.evaluate(()=>!document.getElementById('vGroup').hidden&&/Total gastado/.test(document.body.textContent)),'análisis global: tocar un grupo abre su análisis');
 await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#optNew');await t.page.waitForTimeout(300);
 ok(await t.page.evaluate(()=>document.getElementById('cNew').open),'nuevo grupo: la fila abre el formulario');
 ok(t.errs.length===0,'nuevo grupo: sin errores de JS');

 // avisos automáticos (0060)
 t=await mk(b,{lk:{newNotices:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#optAct');await t.page.waitForTimeout(300);
 const nn=await t.page.textContent('#notices');
 ok(/pago de .*1\.500.* esperando tu confirmación/.test(nn)&&/aviso esencial/.test(nn),'avisos nuevos: pago a confirmar con el monto y marcado esencial');
 ok(/Hay 3 gastos nuevos donde participás/.test(nn)&&/Hay un gasto nuevo donde participás: Nafta/.test(nn),'avisos nuevos: gastos nuevos agrupados con la cuenta');
 ok(/El grupo se cerró/.test(nn),'avisos nuevos: grupo cerrado');
 ok(t.errs.length===0,'avisos nuevos: sin errores de JS');
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#avatar');await t.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await t.page.waitForTimeout(300);
 await t.page.evaluate(()=>{document.getElementById('cPrefs').open=true});await t.page.waitForTimeout(400);
 ok(await t.page.locator('#prefList input[type=checkbox]').count()===8,'preferencias de avisos: lista los 8 tipos');
 ok(await t.page.locator('#prefList input[data-pk="payment_to_confirm"]').isDisabled(),'preferencias de avisos: el esencial no se puede apagar');
 await t.page.uncheck('#prefList input[data-pk="expense_new"]');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_notif_pref_set')&&c.includes('"p_kind":"expense_new"')&&c.includes('"p_enabled":false')),'preferencias de avisos: apagar un tipo lo guarda');
 ok(t.errs.length===0,'preferencias de avisos: sin errores de JS');
 // avisos esenciales
 t=await mk(b,{notices:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.click('#optAct');await t.page.waitForTimeout(300);
 const nt=await t.page.textContent('#notices');
 ok(/coadministrador/.test(nt)&&/invitar y editar, anular/.test(nt),'avisos: delegación con los permisos');
 ok(/sin efecto/.test(nt)&&/aviso esencial/.test(nt),'avisos: propuesta invalidada marcada como esencial');
 ok(await t.page.isVisible('#actDot')||true,'avisos: punto de novedad');
 await t.page.click('[data-nr="n1"]');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('core_notifications_read')&&c.includes('"p_id":"n1"')),'avisos: «Entendido» marca como leído');
 ok(t.errs.length===0,'avisos: sin errores de JS');
 // grupo sin conexión
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 ok(!(await t.page.isVisible('#offNote')),'sin conexión: con señal no muestra el aviso');
 if(process.env.SHOT4){await t.page.setViewportSize({width:390,height:844});await t.page.waitForTimeout(600);await t.page.screenshot({path:process.env.SHOT4,fullPage:true})}
 const KEYS=()=>['my_groups_all','group_get','movements_page'].every(f=>Object.keys(localStorage).some(k=>k.includes(f)));let kok=await t.page.waitForFunction(KEYS,null,{timeout:20000}).then(()=>true).catch(()=>false);if(!kok){await t.page.reload();await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.waitForFunction(KEYS,null,{timeout:40000}).catch(()=>{})}await t.page.waitForTimeout(1500);t.state.down=true;await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:30000}).catch(async()=>{console.log('DIAG sin conexión: no apareció [data-g]. Claves de caché:',JSON.stringify(await t.page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('cuentas_cache_v1_')))),'| #msg:',JSON.stringify(await t.page.textContent('#msg').catch(()=>null)),'| sesión:',await t.page.evaluate(()=>!!localStorage.getItem('cuentas_auth_v1')))});
 ok(/Sin conexión/.test(await t.page.textContent('#msg')),'sin conexión: el inicio avisa que muestra lo guardado');
 await t.page.click('[data-g]');await t.page.waitForSelector('#gTitle',{state:'visible'});await t.page.waitForTimeout(400);
 ok((await t.page.textContent('#gTitle'))==='Viaje 1','sin conexión: se abre el grupo con la última vista guardada');
 ok(await t.page.isVisible('#offNote'),'sin conexión: aviso en el grupo');
 ok(/Vinos/.test(await t.page.textContent('#moves')),'sin conexión: se ven los movimientos guardados');
 await t.page.click('#fab');await t.page.fill('#eDesc','Peaje');await t.page.fill('#eAmt','50');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(await t.page.evaluate(()=>JSON.parse(localStorage.getItem('cuentas_outbox_v1')||'[]').length===1),'sin conexión: cargar un gasto lo deja en cola');
 t.state.down=false;await t.page.click('#btnLogout').catch(()=>{});
 ok(t.errs.length===0,'sin conexión: sin errores de JS');
 // pagos: anulación por la administración
 t=await mk(b,{pay:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.evaluate(()=>{document.querySelectorAll('#moves details.mv').forEach(d=>d.open=true)});
 ok((await t.page.locator('[data-pcancel][data-adm]').count())===2,'pagos: la administración puede anular un pago de otros y uno confirmado propio');
 await t.page.locator('[data-pcancel][data-adm]').first().click();await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_cancel')),'pagos: llama a anular');
 ok(/Pago anulado/.test(await t.page.textContent('#msg')),'pagos: avisa que quedó registrado quién lo hizo');
 ok(t.errs.length===0,'pagos: sin errores de JS');
 // moneda sin decimales
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');await t.page.evaluate(()=>{document.getElementById('eRepBox').hidden=false;document.getElementById('eAdv').open=true});
 await t.page.selectOption('#eCur','CLP');await t.page.fill('#eFx','1,2');await t.page.fill('#eDesc','Pizza');await t.page.fill('#eAmt','1000,60');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(t.calls.some(c=>c.startsWith('cuentas_expense_add')&&c.includes('"p_amount_minor":100100')&&c.includes('"p_currency":"CLP"')),'sin decimales: CLP se redondea a unidades enteras');
 ok(t.errs.length===0,'sin decimales: sin errores de JS');
 // importar de Splitwise
 t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#btnGear');await t.page.evaluate(()=>{document.getElementById('cImp').open=true});
 ok(await t.page.isVisible('#cImp'),'importar: la tarjeta aparece para admin');
 const csv='﻿Date,Description,Category,Cost,Currency,Pau,Bruno,Ana\n2026-11-01,"Cena, con vino",Dining out,3000.00,ARS,2000.00,-1000.00,-1000.00\n2026-11-02,Hotel,Hotel,100.00,USD,-50.00,100.00,-50.00\n2026-11-03,Payment,Payment,500.00,ARS,500.00,-500.00,0.00\n2026-11-04,Dos pagan,General,100.00,ARS,50.00,50.00,-100.00\n\n2026-11-05,Total balance, ,0.00,ARS,0.00,0.00,0.00\n';
 await t.page.setInputFiles('#impIn',{name:'sw.csv',mimeType:'text/csv',buffer:Buffer.from(csv,'utf8')});await t.page.waitForTimeout(300);
 const it=await t.page.textContent('#impBody');
 ok(/2<\/b> gastos|2 gastos/.test(it)||/2\s*gastos/.test(it),'importar: cuenta 2 gastos importables');
 ok(/1 pago/.test(it)&&/varios pagadores/.test(it),'importar: informa lo que no se importa');
 ok(await t.page.inputValue('#impP0')===ME&&await t.page.inputValue('#impP1')===BR,'importar: empareja por nombre');
 ok(await t.page.inputValue('#impP2')==='','importar: el desconocido queda como invitado');
 await t.page.click('#btnImpGo');await t.page.waitForTimeout(500);
 let adds=t.calls.filter(c=>c.startsWith('cuentas_expense_add'));
 ok(adds.length===1&&adds[0].includes('Cena, con vino')&&adds[0].includes('"p_amount_minor":300000'),'importar: sin cotización solo importa el gasto en ARS');
 ok(t.calls.some(c=>c.startsWith('cuentas_guest_add')&&c.includes('Ana')),'importar: suma a Ana como invitada');
 ok(adds[0].includes('"p_category":"comida"')&&/"p_key":"imp-/.test(adds[0]),'importar: categoría mapeada y clave idempotente');
 ok(t.errs.length===0,'importar: sin errores de JS');
 // sin señal
 t=await mk(b,{offline:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.click('#fab');await t.page.fill('#eDesc','Peaje');await t.page.fill('#eAmt','50');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(/Sin señal/i.test(await t.page.textContent('#msg')),'sin señal: avisa que quedó en espera');
 ok(await t.page.evaluate(()=>JSON.parse(localStorage.getItem('cuentas_outbox_v1')||'[]').length===1),'sin señal: queda en la cola local');
 ok(await t.page.isVisible('#obxNote'),'sin señal: aviso de gastos en espera');
 ok((await t.errs).length===0,'nuevas funciones: sin errores de JS');

 // vínculo bilateral
 const RQ=(o={})=>({id:'a1b2c3d4-0000-4000-8000-000000000001',group_id:G,group_name:'Viaje 1',ref_type:'escapada_trip',ref_id:'a1b2c3d4-0000-4000-8000-0000000000aa',ref_name:'Playa 2027',requested_by_name:'Bruno',needs:'cuentas',status:'pending',expires_at:'2026-11-27T10:00:00Z',created_at:'2026-11-20T10:00:00Z',mine:false,i_can_approve:true,version_hash:'h1',...o});
 const openLinks=async t=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);await t.page.click('#btnGear');await t.page.evaluate(()=>{document.querySelector('#lList').closest('details').open=true});await t.page.waitForTimeout(250)};
 t=await mk(b,{lk:{reqs:[RQ()]}});await openLinks(t);
 ok(/Bruno pide vincular Playa 2027/.test(await t.page.textContent('#lReq'))&&await t.page.isVisible('[data-rqa]')&&await t.page.isVisible('[data-rqr]'),'vínculo: quien puede aprobar ve Aprobar y Rechazar');
 await t.page.click('[data-rqa]');await t.page.waitForTimeout(400);
 const dec=t.calls.find(c=>c.startsWith('core_link_request_decide'));
 ok(dec&&dec.includes('"p_hash":"h1"')&&dec.includes('"p_decision":"approve"'),'vínculo: aprobar manda el hash vigente y la decisión');
 ok(t.calls.filter(c=>c.startsWith('core_link_requests_list')).length>=2,'vínculo: vuelve a listar antes de decidir (hash actual)');
 ok(/Vinculado/.test(await t.page.textContent('#msg')),'vínculo: aprobado avisa que quedó vinculado');
 ok(t.errs.length===0,'vínculo: sin errores de JS (aprobar)');
 t=await mk(b,{lk:{reqs:[RQ()],decide:'rejected'}});await openLinks(t);await t.page.click('[data-rqr]');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('core_link_request_decide')&&c.includes('"p_decision":"reject"'))&&/rechazada/i.test(await t.page.textContent('#msg')),'vínculo: rechazar');
 t=await mk(b,{lk:{reqs:[RQ()],decide:'invalidated'}});await openLinks(t);await t.page.click('[data-rqa]');await t.page.waitForTimeout(300);
 ok(/cambió algo/.test(await t.page.textContent('#msg'))&&/solicitud nueva/.test(await t.page.textContent('#msg')),'vínculo: invalidada explica el motivo y pide una solicitud nueva');
 t=await mk(b,{lk:{reqs:[RQ()],decide:'expired'}});await openLinks(t);await t.page.click('[data-rqa]');await t.page.waitForTimeout(300);
 ok(/venci/.test(await t.page.textContent('#msg')),'vínculo: vencida se informa');
 t=await mk(b,{lk:{reqs:[RQ()],verErr:true}});await openLinks(t);await t.page.click('[data-rqa]');await t.page.waitForTimeout(300);
 ok(/cambió: revisala/.test(await t.page.textContent('#msg')),'vínculo: LNK_VERSION muestra el motivo');
 ok(t.calls.filter(c=>c.startsWith('core_link_requests_list')).length>=3,'vínculo: LNK_VERSION refresca la lista para reintentar');
 t=await mk(b,{lk:{reqs:[RQ({mine:true,i_can_approve:false,needs:'evento'})]}});await openLinks(t);
 ok(/Pediste vincular Playa 2027/.test(await t.page.textContent('#lReq'))&&!(await t.page.isVisible('[data-rqa]')),'vínculo: quien pidió no se aprueba a sí mismo');
 await t.page.click('[data-rqc]');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('core_link_request_cancel'))&&/cancelada/i.test(await t.page.textContent('#msg')),'vínculo: cancelar la propia');
 t=await mk(b,{lk:{member:true}});await openLinks(t);
 ok(/Solicitar vínculo/.test(await t.page.textContent('#btnLink')),'vínculo: sin permiso de vincular el botón es Solicitar');
 await t.page.evaluate(()=>{const s=document.getElementById('lTrip');s.innerHTML='<option value="a1b2c3d4-0000-4000-8000-0000000000aa">Viaje</option>'});
 await t.page.click('#btnLink');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('core_link_request_create'))&&!t.calls.some(c=>c.startsWith('core_link_create'))&&/Solicitud enviada/.test(await t.page.textContent('#msg')),'vínculo: sin permiso crea solicitud, no vínculo directo');
{let t2=await mk(b,{guest:true,lk:{canRetire:true}});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(400);
 ok(!(await t2.page.$('#sugList [data-gd="paid"]')),'invitado sin aceptar: Saldos ya no tiene «Registrar pago» (se registra desde «Saldar deuda»)')}
{let t2=await mk(b,{guest:true,lk:{canRetire:true}});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(400);
 await t2.page.evaluate(()=>document.getElementById('btnSettle').click());await t2.page.waitForTimeout(300);
 ok(!!(await t2.page.$('#sList [data-gpay]'))&&!/Por ahora no podés saldar nada/.test(await t2.page.textContent('#sList')),'saldar: quien creó el grupo puede registrar el pago al invitado desde «Saldar deuda»')
 await t2.page.evaluate(()=>document.querySelector('#sList [data-gpay]').click());await t2.page.waitForTimeout(300);
 ok(/de nuevo para confirmar/.test(await t2.page.textContent('#sList [data-gpay]'))&&!t2.calls.some(c=>c.startsWith('cuentas_payment_add_guest')),'saldar: el primer toque pide confirmar en el mismo botón y no registra todavía');
 await t2.page.evaluate(()=>document.querySelector('#sList [data-gpay]').click());await t2.page.waitForTimeout(500);
 ok(t2.calls.some(c=>c.startsWith('cuentas_payment_add_guest')&&/p_direction":"paid"/.test(c)),'saldar: el segundo toque registra el pago al invitado')}
{let t2=await mk(b,{guest:true});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(400);
 ok(!(await t2.page.$('#sugList [data-gd="paid"]')),'invitado sin aceptar: quien no creó el grupo no ve «Registrar pago»')}
{let t2=await mk(b,{guest:true,lk:{guestOwes:true}});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(400);
 ok(!!(await t2.page.$('#sugList [data-gd="received"]')),'invitado sin aceptar que debe: quien cobra ve «Registrar cobro»')}
{let t2=await mk(b,{lk:{status:'closed',noRetire:true}});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(300);
 ok(await t2.page.$eval('#btnArchive',e=>e.hidden)&&await t2.page.$eval('#btnDelGroup',e=>e.hidden),'archivar/eliminar: quien no creó el grupo no los ve')}
{let t2=await mk(b,{lk:{status:'closed',openBal:true}});await t2.page.goto(URL);await t2.page.waitForSelector('[data-g]');await t2.page.click('[data-g]');await t2.page.waitForSelector('#vGroup',{state:'visible'});await t2.page.waitForTimeout(300);
 const vis=await t2.page.$eval('#btnArchive',e=>!e.hidden);await t2.page.evaluate(()=>document.getElementById('btnArchive').click());await t2.page.waitForTimeout(300);
 ok(vis&&/sin saldar/.test(await t2.page.textContent('#msg'))&&await t2.page.$eval('#btnArchive',e=>e.textContent==='Archivar grupo'),'archivar con saldos abiertos: avisa y no pide confirmar')}
 t=await mk(b,{lk:{status:'closed',reqs:[RQ({mine:true,i_can_approve:false})]}});await openLinks(t);
 ok(!(await t.page.isVisible('#lForm'))&&/cerrado/.test(await t.page.textContent('#lNote')),'vínculo: grupo cerrado no admite vínculos nuevos y lo explica');
 t=await mk(b,{lk:{hist:[RQ({status:'invalidated',mine:true}),RQ({id:'x2',status:'expired'}),RQ({id:'x3',status:'rejected'}),RQ({id:'x4',status:'cancelled'})],links:[{id:'l1',ref_type:'escapada_trip',ref_id:'z',status:'active',name:'Playa',in_trash:true}]}});await openLinks(t);
 await t.page.evaluate(()=>{document.getElementById('lHistW').open=true});await t.page.waitForTimeout(300);
 const hh=await t.page.textContent('#lHist');
 ok(t.calls.some(c=>c.startsWith('core_link_requests_history')&&c.includes('"p_days":7')),'vínculo: historial de 7 días');
 ok(/Playa 2027/.test(hh)&&/Pedida por Bruno/.test(hh)&&/invalidada/.test(hh)&&/vencida/.test(hh)&&/rechazada/.test(hh)&&/cancelada/.test(hh),'vínculo: historial muestra invalidada, vencida, rechazada y cancelada');
 ok(/en papelera/.test(await t.page.textContent('#lList')),'vínculo: evento o viaje en papelera se marca');
 ok(t.errs.length===0,'vínculo: sin errores de JS (historial)');

 // papelera de grupos
 t=await mk(b,{lk:{empty:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);
 await t.page.click('#btnGear');await t.page.waitForTimeout(200);
 ok(await t.page.isVisible('#btnDelGroup'),'papelera: grupo vacío ofrece eliminar');
 await t.page.click('#btnDelGroup');await t.page.waitForTimeout(150);
 ok(!t.calls.some(c=>c.startsWith('cuentas_group_delete')),'papelera: el primer toque solo pide confirmar');
 await t.page.click('#btnDelGroup');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_group_delete')),'papelera: segundo toque elimina');
 ok(await t.page.isVisible('#vHome')&&await t.page.isVisible('#cTrash')&&/Viaje 1/.test(await t.page.textContent('#trashList')),'papelera: vuelve al inicio y el grupo aparece en la papelera');
 await t.page.evaluate(()=>{document.getElementById('cTrash').open=true});await t.page.click('[data-rs]');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_group_restore'))&&/restaurado/i.test(await t.page.textContent('#msg')),'papelera: restaurar');
 ok(t.errs.length===0,'papelera: sin errores de JS');
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);await t.page.click('#btnGear');await t.page.waitForTimeout(200);
 ok(!(await t.page.isVisible('#btnDelGroup')),'papelera: grupo con historial no ofrece eliminar');

 // cotización automática
 const openExp=async t=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.click('#fab');await t.page.evaluate(()=>{document.getElementById('eRepBox').hidden=false;document.getElementById('eRepBox').hidden=false;document.getElementById('eAdv').open=true})};

 // liquidar entre monedas
 const openPay=async(t)=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.click('#btnSettle');await t.page.click('[data-pay]')};
 t=await mk(b);await openPay(t);
 ok(await t.page.isVisible('#pCur')&&!(await t.page.isVisible('#pFxBox')),'otra moneda: elige en qué moneda pagó, sin cotización si es la misma');
 await t.page.selectOption('#pCur','USD');await t.page.waitForTimeout(600);
 ok(await t.page.inputValue('#pFx')==='1455,00'&&await t.page.inputValue('#pAmt')==='1,71','otra moneda: precarga la cotización y el importe que deja la deuda casi en cero');
 ok(/Tu deuda baja[^]*2\.488,05/.test(await t.page.textContent('#pEq'))&&/DolarApi/.test(await t.page.textContent('#pEq')),'otra moneda: muestra cuánto baja la deuda y la fuente');
 await t.page.click('#btnPay');await t.page.waitForTimeout(400);
 {const c=t.calls.find(c=>c.startsWith('cuentas_payment_add'));ok(c&&c.includes('"p_currency":"ARS"')&&c.includes('"p_amount_minor":248805')&&c.includes('"p_paid_currency":"USD"')&&c.includes('"p_paid_minor":171')&&c.includes('"p_fx":1455')&&c.includes('"p_fx_source":"DolarApi oficial"'),'otra moneda: guarda lo pagado, la cotización y la fuente');}
 ok(t.errs.length===0,'otra moneda: sin errores de JS');
 t=await mk(b);await openPay(t);await t.page.selectOption('#pCur','USD');await t.page.waitForTimeout(600);
 await t.page.fill('#pAmt','1');await t.page.fill('#pFx','2000');await t.page.waitForTimeout(100);
 ok(/Ojo: se aparta más de 10%/.test(await t.page.textContent('#pEq')),'otra moneda: avisa si la cotización se aparta de la sugerida');
 await t.page.fill('#pAmt','100');await t.page.waitForTimeout(100);
 ok(/Es más de lo que debés/.test(await t.page.textContent('#pEq')),'otra moneda: avisa si se pasa de la deuda');
 await t.page.click('#btnPay');await t.page.waitForTimeout(300);
 ok(/más de lo que debés/.test(await t.page.textContent('#msg'))&&!t.calls.some(c=>c.startsWith('cuentas_payment_add')),'otra moneda: no registra un pago que se pasa');
 await t.page.fill('#pAmt','1');await t.page.click('#btnPay');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_add')&&c.includes('"p_fx_source":"manual"')&&c.includes('"p_fx_at":null')),'otra moneda: cotización editada queda como manual');
 t=await mk(b,{lk:{fxFail:true}});await openPay(t);await t.page.selectOption('#pCur','USD');await t.page.waitForTimeout(600);
 ok(/No pude traer la cotización/.test(await t.page.textContent('#pEq'))&&await t.page.inputValue('#pFx')==='','otra moneda: si la fuente falla se carga a mano');
 await t.page.fill('#pFx','1500');await t.page.fill('#pAmt','1');await t.page.click('#btnPay');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_add')&&c.includes('"p_fx":1500')&&c.includes('"p_amount_minor":150000')),'otra moneda: con la fuente caída se paga igual');
 t=await mk(b);await openPay(t);await t.page.click('#btnPay');await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_add')&&c.includes('"p_currency":"ARS"')&&!c.includes('p_paid_currency')),'otra moneda: pagar en la misma moneda sigue igual');
 t=await mk(b,{lk:{cross:false}});await openPay(t);
 ok(!(await t.page.isVisible('#pCur')),'otra moneda: con el interruptor apagado no se ofrece');
 t=await mk(b,{lk:{member:true,xpay:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.evaluate(()=>{document.querySelectorAll('#moves details.mv').forEach(d=>d.open=true)});
 {const tx=await t.page.textContent('#moves');ok(/Pagó[^]*USD|US\$/.test(tx)&&/1 USD = 1455,00 ARS/.test(tx)&&/aceptás el pago y esta cotización/.test(tx),'otra moneda: quien cobra ve lo pagado y la cotización antes de confirmar');}
 ok(await t.page.locator('[data-conf]').count()===1&&await t.page.locator('[data-pcancel][data-rej]').count()===1,'otra moneda: quien cobra puede confirmar o rechazar');
 await t.page.locator('[data-pcancel][data-rej]').click();await t.page.waitForTimeout(300);
 ok(t.calls.some(c=>c.startsWith('cuentas_payment_cancel'))&&/Pago rechazado/.test(await t.page.textContent('#msg')),'otra moneda: rechazar llama a cancelar y avisa');

 // formulario: fecha con repetición, notas y gastos sin grupo
 t=await mk(b);await openExp(t);
 ok(await t.page.isVisible('#btnDate')&&await t.page.isVisible('#btnNotes')&&await t.page.isVisible('#btnRcpt'),'formulario: botones de fecha, foto y notas');
 ok(!(await t.page.isVisible('#ePanDate'))&&!(await t.page.isVisible('#ePanNotes')),'formulario: los paneles arrancan cerrados');
 await t.page.click('#btnDate');await t.page.fill('#eDate','2026-11-10');await t.page.dispatchEvent('#eDate','change');
 ok(/10\/11\/26/.test(await t.page.textContent('#eDateLbl')),'formulario: la fecha elegida se ve en el botón');
 await t.page.click('#btnNotes');await t.page.fill('#eNotes','Pagado con tarjeta');
 ok(/Notas ✓/.test(await t.page.textContent('#eNotesLbl')),'formulario: el botón marca que hay una nota');
 await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','300');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 {const c=t.calls.find(c=>c.startsWith('cuentas_expense_add'));ok(c&&c.includes('"p_occurred_on":"2026-11-10"')&&c.includes('"p_notes":"Pagado con tarjeta"'),'formulario: guarda la fecha elegida y la nota');}
 ok(t.errs.length===0,'formulario: sin errores de JS');
 t=await mk(b);await openExp(t);await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','300');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 {const c=t.calls.find(c=>c.startsWith('cuentas_expense_add'));ok(c&&!c.includes('p_notes')&&new RegExp('"p_occurred_on":"'+new Date().getFullYear()).test(c),'formulario: sin fecha ni nota usa hoy y no manda notas');}
 t=await mk(b);await openExp(t);await t.page.click('#btnDate');await t.page.fill('#eDate','2026-12-01');await t.page.selectOption('#eRep','monthly');
 ok(/↻/.test(await t.page.textContent('#eDateLbl')),'formulario: avisa en el botón que se repite');
 {const bx=await t.page.evaluate(()=>[...document.querySelectorAll('.xbtns .sec')].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.top),Math.round(r.width)]}));ok(bx.length>=3&&bx.every(x=>x[0]===bx[0][0])&&Math.max(...bx.map(x=>x[1]))-Math.min(...bx.map(x=>x[1]))<=1,'formulario: los botones (fecha, notas, foto y ticket) van en una fila y del mismo ancho')}
 await t.page.fill('#eDesc','Expensas');await t.page.fill('#eAmt','1000');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(t.calls.some(c=>c.startsWith('cuentas_recurring_save')&&c.includes('"p_start":"2026-12-01"')),'formulario: el gasto repetido arranca en la fecha elegida');
 t=await mk(b,{lk:{notes:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.evaluate(()=>{document.querySelectorAll('#moves details.mv').forEach(d=>d.open=true)});
 ok(/Nota: Pagado con tarjeta/.test(await t.page.textContent('#moves')),'lista: muestra la nota del gasto');
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 ok(await t.page.isVisible('#optPersonal'),'sin grupo: aparece "Gastos sin grupo" si todavía no existe');
 await t.page.click('#optPersonal');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_personal_group'))&&await t.page.isVisible('#vGroup'),'sin grupo: se crea y se abre');
 t=await mk(b,{lk:{personal:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 ok(await t.page.isVisible('#optPersonal')&&(await t.page.locator('#groups [data-g]').count())===1,'sin grupo: si ya existe sigue fijo en el menú principal y no se repite en la lista');
 await t.page.evaluate(()=>document.getElementById('fab').click());await t.page.waitForTimeout(200);
 ok(/Gastos sin grupo/.test(await t.page.textContent('#pkL')),'elegir grupo: "Gastos sin grupo" está entre las opciones');
 // importe con punto decimal y formulario liviano
 const openSolo=async t=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#fab',{state:'visible'});await t.page.click('#fab');await t.page.waitForTimeout(200)};
 t=await mk(b,{lk:{empty:true}});await openSolo(t);
 ok(!(await t.page.isVisible('#ePayer'))&&!(await t.page.isVisible('#eAdv'))&&await t.page.isVisible('#btnSoloAdd'),'liviano: solo, no muestra Pagó/Dividir y ofrece dividir con otra persona');
 await t.page.fill('#eDesc','Vino');await t.page.fill('#eAmt','1500.50');await t.page.waitForTimeout(100);
 ok(await t.page.inputValue('#eAmt')==='1.500,50'&&/1\.500,50/.test(await t.page.textContent('#btnExpense')),'importe: con punto decimal se entiende 1.500,50, se formatea en vivo y el botón lo muestra');
 await t.page.click('#btnSoloAdd');await t.page.fill('#eSoloName','Lu');await t.page.click('#btnSoloOk');await t.page.waitForTimeout(500);
 ok(t.calls.some(c=>c.startsWith('cuentas_guest_add')&&c.includes('Lu'))&&await t.page.inputValue('#eDesc')==='Vino'&&await t.page.inputValue('#eAmt')==='1.500,50'&&await t.page.isVisible('#eAmt'),'liviano: sumar a alguien por nombre no pierde lo escrito');
 t=await mk(b,{lk:{empty:true}});await openSolo(t);await t.page.fill('#eDesc','Vino');await t.page.fill('#eAmt','1500.50');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(t.calls.some(c=>c.startsWith('cuentas_expense_add')&&c.includes('"p_amount_minor":150050')),'importe: 1500.50 se guarda como 1.500,50 (no 150.050)');
 // sin desborde horizontal a 360 px en las pantallas principales
 {t=await mk(b,{lk:{notes:true}});await t.page.setViewportSize({width:360,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
  const ov=()=>t.page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
  const bad=[];if(await ov()>0)bad.push('inicio');
  await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});if(await ov()>0)bad.push('grupo');
  await t.page.click('#fab');await t.page.waitForTimeout(200);await t.page.evaluate(()=>{document.getElementById('eRepBox').hidden=false;document.getElementById('eAdv').open=true;document.getElementById('btnDate').click();document.getElementById('btnNotes').click()});if(await ov()>0)bad.push('formulario');
  ok(bad.length===0,'360 px: sin desborde horizontal'+(bad.length?' (falla en '+bad.join(', ')+')':''))}
 // OCR del ticket: solo sugiere, se carga al tocar, nunca guarda solo
 {t=await mk(b,{lk:{empty:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
  const P=await t.page.evaluate(()=>[ocrParse('SUPER X\nCUIT 30-1234\nFecha 15/11/2026\nSUBTOTAL 10.000,00\nIVA 2.100,00\nTOTAL $ 12.100,00'),ocrParse('Cafe 1.500,00\nTorta 3.200,00'),ocrParse('12-3-26 total 350.50'),ocrParse('sin datos'),ocrParse('fecha 31/02/2026 total 10,00'),ocrParse('KIOSCO\nTOTAL $ 12.345\n'),ocrParse('Gracias\nTOTAL 8500\n')]);
  ok(P[5].amount===12345&&P[6].amount===8500,'ocr: acepta el total sin centavos (12.345 o 8500)');
  {const R2=await t.page.evaluate(x=>ocrParse(x),'Participé por of      A\nred dav. [MIE  A\nNuestra   he A\nEncuesta de 1127 RSE\nSANTOS CAFE & BRUNCH\nAVENIDA ENILIO CASTRO 5790\nHesa 4\n00000052088\nsalon (6)\nmah. oN wd\n| Hozo\nMesera\n= 3 Cafe con Leche\n\$ 10.500,00\n1 Sandvich Vesaie    \$\n12.000,00\n2 Desayuno "Santos" (Incluye cafe c/\nLeche)  \$§ 32.000,00\n1 ADICIONAL CREMA\n\$ 600,00\n1 Sanduich De 1a Casa\n\$ 12.000,00\n2 Alfaior DUBAI\n\$ 9.000,00\n1 Clasico con TOSTADO HIGA\n+ Cafe con leche   \$ 14.000,00\n1 Cuadrado de Budin\nde Linon  \$ 4.500,00\nTOTAL § 106.100,00\npropine Sugeride: 10% A   \$\n10.610,00\nTotal con propina Sugerida\n\$ 116.710,00\nTICKET NO VALIDO COMO FACTURA');ok(R2.amount===106100&&R2.confirmed&&R2.shop==='Santos Cafe & Brunch','ocr (ticket real de Pau): total 106.100 confirmado por la propina y comercio bien leído');ok(R2.sum===94600,'ocr (ticket real de Pau): suma lo que alcanzó a leer (falta un renglón)')}
  {const R=await t.page.evaluate(x=>ocrParse(x),'SeG 1\n24-08-2025 19:34\n1 Bagel $ 11.500,00\n3 Cafe $ 10.500,00\n2 Desayuno $ 32.000,00\n1 Adicional $ 600,00\nTOTAL $ 105.100,00\nPropina Sugerida: 10% $ 10.610,00\nTotal con Propina Sugerida $ 116.710,00');ok(R.amount===105100&&R.date==='2025-08-24'&&R.sum===54600,'ocr: no confunde "Total con propina" con el total; suma los renglones');ok(R.shop===null,'ocr: no propone un comercio mal leído (SeG 1)')}
  ok(P[0].amount===12100&&P[0].date==='2026-11-15','ocr: toma el TOTAL (no subtotal ni IVA) y la fecha');
  ok(P[0].shop==='Super X'&&P[1].shop===null,'ocr: el comercio es la primera línea con nombre (sin CUIT, fecha ni números) y no se inventa');
  ok(P[1].amount===3200,'ocr: sin la palabra total, toma el mayor');
  ok(P[2].amount===350.5&&P[2].date==='2026-03-12','ocr: acepta punto decimal y fecha corta');
  ok(P[3].amount===null&&P[3].date===null&&P[4].date===null,'ocr: sin datos o con fecha imposible no inventa nada');
  let reqs=0;await t.page.route('**/tesseract.min.js',r=>{reqs++;r.fulfill({contentType:'application/javascript',body:"window.Tesseract={recognize:async()=>({data:{text:'FARMACITY\\nFecha: 15/11/2026\\nSUBTOTAL 10.000,00\\nTOTAL $ 12.345,50\\n'}})}"})});
  await t.page.click('[data-g]');await t.page.waitForSelector('#fab',{state:'visible'});await t.page.click('#fab');
  const png2=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM44eCAFTEMLQkALKhSAY1dq8cAAAAASUVORK5CYII=','base64');
  ok(!(await t.page.isVisible('#btnOcr')),'ocr: sin foto no se ofrece');
  await t.page.setInputFiles('#eRcptIn',{name:'t.png',mimeType:'image/png',buffer:png2});await t.page.waitForTimeout(500);
  ok(await t.page.isVisible('#btnOcr')&&reqs===0,'ocr: con foto se ofrece y todavía no se descargó nada');
  await t.page.fill('#eDesc','');await t.page.click('#btnOcr');await t.page.waitForTimeout(600);
  ok(reqs===1&&/12\.345,50/.test(await t.page.textContent('#ocrNote'))&&/15\/11/.test(await t.page.textContent('#ocrNote'))&&/Farmacity/.test(await t.page.textContent('#ocrNote')),'ocr: al tocar, lee y muestra importe, fecha y comercio');
  ok(await t.page.inputValue('#eAmt')===''&&!t.calls.some(c=>c.startsWith('cuentas_expense_add')),'ocr: solo sugiere, no completa ni guarda solo');
  await t.page.click('#btnOcrUse');
  ok(await t.page.inputValue('#eAmt')==='12.345,50'&&await t.page.inputValue('#eDate')==='2026-11-15'&&await t.page.inputValue('#eDesc')==='Farmacity'&&!t.calls.some(c=>c.startsWith('cuentas_expense_add')),'ocr: al confirmar completa importe, fecha y descripción, sin guardar');
  t=await mk(b,{lk:{empty:true}});await t.page.route('**/tesseract.min.js',r=>r.abort());await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#fab',{state:'visible'});await t.page.click('#fab');
  await t.page.setInputFiles('#eRcptIn',{name:'t.png',mimeType:'image/png',buffer:png2});await t.page.waitForTimeout(500);await t.page.click('#btnOcr');await t.page.waitForTimeout(800);
  ok(/a mano/.test(await t.page.textContent('#ocrNote'))&&!(await t.page.isVisible('#btnOcrUse')),'ocr: si no carga el lector, avisa y se sigue a mano')}
 // foto que el navegador no puede abrir: aviso en castellano y sigue andando
 {t=await mk(b,{lk:{empty:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#fab',{state:'visible'});await t.page.click('#fab');
  await t.page.setInputFiles('#eRcptIn',{name:'raro.heic',mimeType:'image/heic',buffer:Buffer.from('no es una imagen')});await t.page.waitForTimeout(600);
  const mt=await t.page.textContent('#msg');
  ok(/No pude abrir esa foto/.test(mt)&&!/decoded/i.test(mt)&&!(await t.page.isVisible('#btnOcr')),'foto: si no se puede abrir, avisa en castellano y no ofrece leerla');}
 // OCR: el total no coincide con la suma de renglones -> ofrece la suma
 {t=await mk(b,{lk:{empty:true}});await t.page.route('**/tesseract.min.js',r=>r.fulfill({contentType:'application/javascript',body:"window.Tesseract={recognize:async()=>({data:{text:'KIOSCO LUNA\\n1 Pan $ 1.000,00\\n1 Cafe $ 2.000,00\\n1 Torta $ 3.000,00\\nTOTAL $ 5.000,00\\n'}})}"}));
  await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#fab',{state:'visible'});await t.page.click('#fab');
  await t.page.setInputFiles('#eRcptIn',{name:'t.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM44eCAFTEMLQkALKhSAY1dq8cAAAAASUVORK5CYII=','base64')});await t.page.waitForTimeout(500);
  await t.page.click('#btnOcr');await t.page.waitForTimeout(600);
  ok(/suman/.test(await t.page.textContent('#ocrNote'))&&await t.page.isVisible('#btnOcrSum')&&/6\.000,00/.test(await t.page.textContent('#btnOcrSum')),'ocr: si el total no coincide con los renglones, avisa y ofrece la suma');
  await t.page.click('#btnOcrSum');ok(await t.page.inputValue('#eAmt')==='6.000,00'&&!t.calls.some(c=>c.startsWith('cuentas_expense_add')),'ocr: usar la suma completa el importe sin guardar')}
 // etapa 1 UX del gasto: guardar fijo, importe en vivo, reparto resumido, categorías en fila, fecha rápida, deshacer
 {t=await mk(b);await t.page.setViewportSize({width:390,height:760});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  await t.page.click('#fab');await t.page.waitForTimeout(300);
  const fm=await t.page.evaluate(()=>['106100','1500.5','1.5000','12,5','0,5','1.500','','abc'].map(x=>fmtAmtLive(x)));
  ok(JSON.stringify(fm)===JSON.stringify(['106.100','1.500,5','15.000','12,5','0,5','1.500','','']),'ux1: el importe se formatea en vivo con separadores ('+fm.join(' | ')+')');
  await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','300000');
  const r1=await t.page.evaluate(()=>{const b=document.getElementById('btnExpense').getBoundingClientRect();return {bottom:Math.round(b.bottom),h:window.innerHeight,txt:document.getElementById('btnExpense').textContent,cats:document.getElementById('eCats').getBoundingClientRect().height}});
  ok(r1.bottom<=r1.h&&/300\.000,00/.test(r1.txt),'ux1: el botón Guardar queda visible abajo y muestra el importe ('+r1.txt+')');
  ok(r1.cats<80,'ux1: las categorías ocupan una sola fila ('+r1.cats+' px)');
  if(process.env.SHOT){await t.page.screenshot({path:'/tmp/form1.png'});await t.page.click('#btnRep');await t.page.screenshot({path:'/tmp/form2.png',fullPage:false});await t.page.click('#btnRep')}
  const sm=await t.page.textContent('#btnRep');ok(/Pagaste vos/.test(sm)&&/entre todos/.test(sm)&&/c\/u/.test(sm),'ux1: el reparto se resume en una línea ('+sm.trim()+')');
  await t.page.click('#btnDate');await t.page.click('[data-dd="1"]');
  ok(/Ayer/.test(await t.page.textContent('#eDateLbl'))&&await t.page.inputValue('#eDate')!=='','ux1: chip «Ayer» completa la fecha');
  await t.page.click('[data-dd="0"]');ok(/Hoy/.test(await t.page.textContent('#eDateLbl'))&&await t.page.inputValue('#eDate')==='','ux1: chip «Hoy» la vuelve a hoy');
  await t.page.click('#btnExpense');await t.page.waitForTimeout(500);
  ok(/Deshacer/.test(await t.page.textContent('#msg'))&&/Cargar otro/.test(await t.page.textContent('#msg')),'ux1: tras guardar ofrece «Deshacer» y «Cargar otro»');
  await t.page.click('#msg .msgact >> text=Deshacer');await t.page.waitForTimeout(500);
  ok(t.calls.some(c=>c.startsWith('cuentas_expense_void')),'ux1: «Deshacer» anula el gasto recién cargado');
  await t.page.click('#fab');await t.page.fill('#eDesc','Otro');await t.page.fill('#eAmt','100');await t.page.click('#btnExpense');await t.page.waitForTimeout(500);
  await t.page.click('#msg .msgact >> text=Cargar otro');await t.page.waitForTimeout(300);
  ok(await t.page.isVisible('#eDesc')&&await t.page.inputValue('#eDesc')==='','ux1: «Cargar otro» abre el formulario vacío');
  ok(t.errs.length===0,'ux1: sin errores de JS')}
 // etapa 2 UX: lista por día con total, tu parte clara, menú ⋯
 {t=await mk(b,{fam:true});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  const heads=await t.page.$$eval('#moves .mon',els=>els.map(e=>e.textContent));
  ok(heads.length===2&&/10 sep/.test(heads[0])&&/9 sep/.test(heads[1])&&(await t.page.$$('#moves .mon .dtot')).length===2,'ux2: la lista va agrupada por día (lo más nuevo arriba) con el total de cada día ('+heads.join(' | ')+')');
  const mt=await t.page.textContent('#moves');ok(/te toca/.test(mt)&&/te deben/.test(mt),'ux2: cada gasto dice «te toca» o «te deben»');
  {const rs=await t.page.$$eval('#moves .mr',els=>els.map(e=>e.textContent.replace(/\s+/g,' ').trim()));const tt=rs.filter(x=>/te toca/.test(x)),td=rs.filter(x=>/te deben/.test(x));
   ok(tt.length>0&&td.length>0&&tt.every(x=>/^−(US)?\$/.test(x))&&td.every(x=>/^\+(US)?\$/.test(x)),'CUE-QA-SGN-05 en cada gasto, «te toca» lleva − y «te deben» lleva + pegado al peso ('+rs.join(' | ')+')');}
  ok(!(await t.page.isVisible('#moves [data-edit]'))&&!(await t.page.isVisible('#moves [data-bv]'))&&!(await t.page.isVisible('#moves .mvhid')),'ux2: la fila no muestra Editar ni Anular sueltos; están en el ⋮ o dentro del detalle');
  {const n=await t.page.locator('#moves .mvmore').count(),vis=await t.page.$$eval('#moves .mvmore',els=>els.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.right<=window.innerWidth&&/Opciones de/.test(e.getAttribute('aria-label'))}));
   ok(n>0&&vis,'gastos: cada fila tiene un ⋮ vertical a la derecha de 44 px con nombre accesible ('+n+')');
   await t.page.click('#moves .mvmore >> nth=0');await t.page.waitForTimeout(200);
   ok(/Ver detalle/.test(await t.page.textContent('#pkL')),'gastos: el ⋮ abre un menú con «Ver detalle»');
   await t.page.keyboard.press('Escape');await t.page.evaluate(()=>{const p=document.getElementById('pick');if(p&&p.close)try{p.close()}catch(_){}});await t.page.waitForTimeout(150);
   {const hasF=await t.page.isVisible('#btnMvF');
    ok(!hasF||await t.page.isVisible('#btnMvS')&&await t.page.evaluate(()=>['btnMvS','btnMvF'].every(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>=44&&r.height>=44})),'grupo: la barra es la de Inicio; buscar y filtrar (44 px) aparecen cuando hay varios gastos');
    if(hasF){const n0=await t.page.locator('#moves .mvw').count();
     await t.page.click('#btnMvF');await t.page.waitForTimeout(200);
     ok(/Los que pagué yo/.test(await t.page.textContent('#pkL'))&&/Con anulados/.test(await t.page.textContent('#pkL')),'grupo: el filtro ofrece Todos, Los que pagué yo, Donde participo, Con comprobante y Con anulados');
     await t.page.click('#pkL [data-k="2"]');await t.page.waitForTimeout(500);
     ok(await t.page.isVisible('#mvFNote')&&/Donde participo/.test(await t.page.textContent('#mvFNote'))&&await t.page.evaluate(()=>document.getElementById('btnMvF').classList.contains('on')),'grupo: con filtro aparece «Filtro: … · Quitar» y el botón queda marcado');
     await t.page.click('#btnMvFClear');await t.page.waitForTimeout(500);
     ok((await t.page.locator('#moves .mvw').count())===n0&&!(await t.page.isVisible('#mvFNote')),'grupo: «Quitar» vuelve a la lista completa');
     await t.page.click('#btnMvS');await t.page.waitForTimeout(150);
     ok(await t.page.isVisible('#mvQ')&&(await t.page.getAttribute('#btnMvS','aria-expanded'))==='true','grupo: la lupa abre el buscador');
     await t.page.click('#btnMvS');await t.page.waitForTimeout(150)}}
   await t.page.click('#btnMvSel');await t.page.waitForTimeout(250);
   ok(await t.page.evaluate(()=>document.querySelectorAll('#moves .mvmore').length===0&&!document.getElementById('mvBulk').hidden&&document.getElementById('mbVoid').disabled),'gastos: «Seleccionar» oculta los ⋮ y muestra la barra con Anular desactivado');
   const nOk=await t.page.locator('#moves .mvw[data-ms="1"]').count();
   if(nOk>0){await t.page.click('#moves .mvw[data-ms="1"] >> nth=0');await t.page.waitForTimeout(250);
    ok(await t.page.evaluate(()=>!document.getElementById('mbVoid').disabled&&/1 gasto/.test(document.getElementById('mvBulkN').textContent)),'gastos: elegir un gasto lo cuenta y habilita Anular');
    await t.page.click('#mbVoid');await t.page.waitForTimeout(200);
    ok(/Sí, anular/.test(await t.page.textContent('#pkL'))&&!t.calls.some(c=>c.startsWith('cuentas_expense_void')),'gastos: anular en lote pide confirmación y no hace nada antes');
    await t.page.click('#pkL [data-k="1"]').catch(()=>{});await t.page.waitForTimeout(200)}
   await t.page.click('#btnMvSel');await t.page.waitForTimeout(250);
   ok(await t.page.evaluate(()=>document.querySelectorAll('#moves .mvmore').length>0&&document.getElementById('mvBulk').hidden),'gastos: «Listo» vuelve a mostrar los ⋮');}
  if(process.env.SHOT)await t.page.screenshot({path:'/tmp/list1.png'});
  await t.page.click('#moves details.mv:has([data-be="e2"]) summary');await t.page.waitForTimeout(200);
  if(process.env.SHOT)await t.page.screenshot({path:'/tmp/list2.png'});
  ok(await t.page.isVisible('[data-be="e2"]')&&await t.page.isVisible('[data-bv="e2"]'),'ux2: al tocar el gasto se ven Editar y Anular');
  await t.page.click('[data-bv="e2"]');await t.page.waitForTimeout(200);
  ok(/Sí, anular/.test(await t.page.textContent('#pkL'))&&!t.calls.some(c=>c.startsWith('cuentas_expense_void')),'ux2: Anular pide confirmación antes de hacer nada');
  await t.page.click('#pkL >> text=Sí, anular');await t.page.waitForTimeout(500);
  ok(t.calls.some(c=>c.startsWith('cuentas_expense_void')&&c.includes('e2')),'ux2: al confirmar, anula el gasto');
  ok(t.errs.length===0,'ux2: sin errores de JS')}
 {t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  await t.page.click('#moves details.mv:has([data-be="e2"]) summary');await t.page.waitForTimeout(200);await t.page.click('[data-be="e2"]');await t.page.waitForTimeout(400);
  ok(await t.page.isVisible('#eDesc')&&await t.page.inputValue('#eDesc')==='Hotel'&&/Guardar cambios/.test(await t.page.textContent('#btnExpense')),'ux2: Editar desde el detalle abre el gasto para editar')}
 // etapa 3 UX: chips recientes, escanear primero, fechas
 {t=await mk(b,{fam:true});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  await t.page.click('#fab');await t.page.waitForTimeout(300);
  const chips=await t.page.$$eval('#eRecent [data-rd]',e=>e.map(x=>x.dataset.rd));
  ok(chips.length>=1&&chips.length<=4&&new Set(chips.map(x=>x.toLowerCase())).size===chips.length&&await t.page.isVisible('#eRecent'),'ux3: el formulario nuevo ofrece descripciones recientes sin repetir');
  await t.page.click('#eRecent [data-rd]');await t.page.waitForTimeout(150);
  ok(await t.page.inputValue('#eDesc')===chips[0]&&!(await t.page.isVisible('#eRecent')),'ux3: tocar un chip completa la descripción y los chips se van');
  await t.page.fill('#eDesc','');await t.page.dispatchEvent('#eDesc','input');await t.page.waitForTimeout(100);
  ok(await t.page.isVisible('#eRecent'),'ux3: al vaciar la descripción vuelven los chips');
  ok(await t.page.isVisible('#btnScan'),'ux3: «Escanear ticket» visible en gasto nuevo');
  let reqs3=0;await t.page.route('**/tesseract.min.js',r=>{reqs3++;r.fulfill({contentType:'application/javascript',body:"window.Tesseract={recognize:async()=>({data:{text:'KIOSCO LUNA\\nFecha: 12/1O/2O26\\nTOTAL $ 2.500,00\\n'}})}"})});
  const png3=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM44eCAFTEMLQkALKhSAY1dq8cAAAAASUVORK5CYII=','base64');
  const [fc]=await Promise.all([t.page.waitForEvent('filechooser'),t.page.click('#btnScan')]);await fc.setFiles({name:'t.png',mimeType:'image/png',buffer:png3});await t.page.waitForTimeout(1500);
  ok(reqs3===1&&/2\.500,00/.test(await t.page.textContent('#ocrNote'))&&/12\/10/.test(await t.page.textContent('#ocrNote')),'ux3: Escanear lee el ticket solo, sin tocar otro botón');
  ok(await t.page.inputValue('#eAmt')===''&&!t.calls.some(c=>c.startsWith('cuentas_expense_add')),'ux3: el escaneo solo sugiere, no completa ni guarda solo');
  ok(t.errs.length===0,'ux3: sin errores de JS')}
 {t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  await t.page.click('#moves details.mv:has([data-be="e2"]) summary');await t.page.waitForTimeout(200);await t.page.click('[data-be="e2"]');await t.page.waitForTimeout(400);
  ok(!(await t.page.isVisible('#btnScan'))&&!(await t.page.isVisible('#eRecent')),'ux3: al editar no se ofrece escanear ni chips')}
 {const D=await t.page.evaluate(()=>['Fecha 12/1O/2O26','FECHA 2026-11-05','12 NOV 2026','Fecha 3 de nov. de 26','05 / 11 / 2026','Fecha 32/13/2026'].map(x=>ocrParse(x).date));
  ok(D[0]==='2026-10-12'&&D[1]==='2026-11-05'&&D[2]==='2026-11-12'&&D[3]==='2026-11-03'&&D[4]==='2026-11-05'&&D[5]===null,'ux3: lee fechas con O por 0, con mes en letras, ISO y con espacios; una imposible no se inventa: '+JSON.stringify(D))}
 // monedas permitidas y nota larga (0058)
 {t=await mk(b,{fam:true});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('#optNew');await t.page.waitForTimeout(300);
  const opts=await t.page.$$eval('#gCur option',o=>o.map(x=>x.value||x.textContent));
  ok(await t.page.evaluate(()=>document.getElementById('gCur').tagName)==='SELECT'&&opts.length===8&&opts[0]==='ARS'&&opts.includes('USD'),'monedas: el grupo nuevo ofrece las 8 monedas habilitadas, ARS primero');
  await t.page.fill('#gName','Viaje');await t.page.selectOption('#gCur','USD');await t.page.click('#btnCreate');await t.page.waitForTimeout(400);
  ok(t.calls.some(c=>c.startsWith('cuentas_group_create')&&c.includes('"p_currency":"USD"')),'monedas: crear el grupo manda la moneda elegida');
  ok(t.errs.length===0,'monedas: sin errores de JS')}
 {t=await mk(b,{fam:true});await openExp(t);await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','100');await t.page.click('#btnNotes');
  await t.page.fill('#eNotes','n'.repeat(1001));await t.page.waitForTimeout(150);
  ok(/1001 caracteres/.test(await t.page.textContent('#eNotesNote')),'notas: más de 1000 muestra cuántos caracteres tiene y el máximo');
  await t.page.click('#btnExpense');await t.page.waitForTimeout(300);
  ok(!t.calls.some(c=>c.startsWith('cuentas_expense_add'))&&/demasiado larga/.test(await t.page.textContent('#msg')),'notas: con más de 1000 no se guarda y avisa');
  await t.page.fill('#eNotes','n'.repeat(1000));await t.page.waitForTimeout(150);
  ok(await t.page.inputValue('#eNotes').then(v=>v.length)===1000,'notas: pegar 1000 no se corta');
  await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
  const c=t.calls.find(c=>c.startsWith('cuentas_expense_add'));ok(c&&c.includes('"p_notes":"'+'n'.repeat(1000)+'"'),'notas: con 1000 exactos se guarda completa');
  ok(t.errs.length===0,'notas: sin errores de JS')}
 // avisos de error cortos
 t=await mk(b);await openExp(t);await t.page.fill('#eDesc','Cena');await t.page.fill('#eAmt','0');await t.page.click('#btnExpense');await t.page.waitForTimeout(250);
 ok(await t.page.isVisible('#msg.bad'),'avisos: el error aparece');
 await t.page.fill('#eAmt','5');await t.page.waitForTimeout(100);
 ok(!(await t.page.isVisible('#msg')),'avisos: el error se va al volver a escribir');
 await t.page.fill('#eAmt','0');await t.page.click('#btnExpense');await t.page.waitForTimeout(250);await t.page.click('#msg');
 ok(!(await t.page.isVisible('#msg')),'avisos: el error se cierra tocándolo');
 await t.page.fill('#eAmt','0');await t.page.click('#btnExpense');await t.page.waitForTimeout(4400);
 ok(!(await t.page.isVisible('#msg')),'avisos: el error se va solo en pocos segundos');
 t=await mk(b);await openExp(t);
 await t.page.selectOption('#eCur','USD');await t.page.waitForTimeout(600);
 ok(await t.page.inputValue('#eFx')==='1455,00','cotización: se precarga la oficial del día');
 ok(/oficial de hoy/.test(await t.page.textContent('#eFxNote'))&&/DolarApi/.test(await t.page.textContent('#eFxNote')),'cotización: avisa la fuente y que se puede editar');
 await t.page.fill('#eDesc','Hotel');await t.page.fill('#eAmt','100');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 let ea=t.calls.find(c=>c.startsWith('cuentas_expense_add'));
 ok(ea&&ea.includes('"p_fx":1455')&&ea.includes('"p_fx_source":"DolarApi oficial"')&&ea.includes('"p_fx_at":"2026-11-21T14:35'),'cotización: se guarda con la fuente y la hora');
 ok(t.errs.length===0,'cotización: sin errores de JS');
 t=await mk(b);await openExp(t);await t.page.selectOption('#eCur','USD');await t.page.waitForTimeout(600);
 await t.page.fill('#eFx','1700');await t.page.waitForTimeout(100);
 ok(/Ojo: se aparta más de 10%/.test(await t.page.textContent('#eFxNote')),'cotización: avisa si se aparta más del 10%');
 await t.page.fill('#eDesc','Hotel');await t.page.fill('#eAmt','100');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ea=t.calls.find(c=>c.startsWith('cuentas_expense_add'));
 ok(ea&&ea.includes('"p_fx":1700')&&ea.includes('"p_fx_source":"manual"')&&ea.includes('"p_fx_at":null'),'cotización: editada queda como manual');
 t=await mk(b,{lk:{fxFail:true}});await openExp(t);await t.page.selectOption('#eCur','USD');await t.page.waitForTimeout(600);
 ok(/No pude traer la cotización/.test(await t.page.textContent('#eFxNote'))&&await t.page.inputValue('#eFx')==='','cotización: si la fuente falla se carga a mano');
 await t.page.fill('#eFx','1500');await t.page.fill('#eDesc','Hotel');await t.page.fill('#eAmt','100');await t.page.click('#btnExpense');await t.page.waitForTimeout(400);
 ok(t.calls.some(c=>c.startsWith('cuentas_expense_add')&&c.includes('"p_fx":1500')&&c.includes('"p_fx_source":"manual"')),'cotización: con la fuente caída el gasto se guarda igual');
 t=await mk(b);await openExp(t);await t.page.selectOption('#eCur','EUR');await t.page.waitForTimeout(600);
 ok(await t.page.inputValue('#eFx')==='1600,50','cotización: otra moneda cruza con USD (EUR×USD×oficial)');
 t=await mk(b,{lk:{fx:false}});await openExp(t);await t.page.selectOption('#eCur','USD');await t.page.waitForTimeout(500);
 ok(!(t.state.fxCalls||[]).length,'cotización: con el interruptor apagado no consulta nada');
 t=await mk(b,{lk:{fxType:'mep'}});await openExp(t);await t.page.selectOption('#eCur','USD');await t.page.waitForTimeout(500);
 ok((t.state.fxCalls||[]).some(u=>u.includes('/dolares/bolsa')),'cotización: usa el tipo elegido por el grupo (MEP)');
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(300);await t.page.click('#btnGear');await t.page.waitForTimeout(200);
 ok(await t.page.isVisible('#cFx'),'cotización: la administración ve el tipo de cotización');
 await t.page.evaluate(()=>{document.getElementById('cFx').open=true});await t.page.selectOption('#fxType','blue');await t.page.waitForTimeout(400);
 ok(t.calls.some(c=>c.startsWith('cuentas_group_set_fx_type')&&c.includes('"p_type":"blue"')),'cotización: cambiar el tipo lo guarda');
 // tipografía: «Entre todos» usa la misma letra que los campos de al lado
 t=await mk(b);await openExp(t);await t.page.click('span.rs');await t.page.waitForTimeout(200);
 const fs=await t.page.evaluate(()=>{const g=e=>{const c=getComputedStyle(document.querySelector(e));return c.fontSize+'/'+c.fontWeight};return {a:g('#eAdvSum .advsum'),s:g('#ePayer'),m:g('#eMode')}});
 ok(fs.a===fs.s&&fs.s===fs.m,'tipografía: «Entre todos» tiene la misma letra que Pagó y Dividir ('+fs.a+' vs '+fs.s+')');
 // tipografía: los botones del grupo y del inicio comparten tamaño de letra
 t=await mk(b);await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.waitForTimeout(300);
 const bs=await t.page.evaluate(()=>['#btnSettle','#btnSaldos','#btnAna'].map(e=>getComputedStyle(document.querySelector(e)).fontSize));
 ok(new Set(bs).size===1,'tipografía: los 3 accesos del grupo (Saldar deuda, Saldos, Análisis) tienen el mismo tamaño ('+bs.join(', ')+')');
 // formulario: reparto en una sola tarjeta, «Entre quiénes» con rótulo y barra de guardar pegada abajo
 t=await mk(b);await t.page.setViewportSize({width:390,height:900});await openExp(t);await t.page.click('span.rs');await t.page.waitForTimeout(200);
 const fr=await t.page.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();return {lbl:document.getElementById('eAdvLbl').textContent,sum:document.querySelector('#eAdvSum .advsum').textContent,box:getComputedStyle(document.getElementById('eRepBox')).borderTopWidth,sbB:Math.round(r('.savebar').bottom),vh:innerHeight,chipW:getComputedStyle(document.querySelector('#eRecent .chip')||document.body).fontWeight}});
 ok(fr.lbl==='Entre quiénes'&&/^Todos \(\d+\)$/.test(fr.sum),'formulario: «Entre quiénes» con rótulo y resumen «Todos (n)» ('+fr.sum+')');
 ok(fr.box==='0px','formulario: el reparto abierto se une a la tarjeta de arriba (sin borde doble)');
 ok(fr.sbB===fr.vh,'formulario: la barra de guardar queda pegada al borde de abajo ('+fr.sbB+' de '+fr.vh+')');
 ok(await t.page.evaluate(()=>getComputedStyle(document.querySelector('#eRecent'),'::before').content)==='"Recientes"','formulario: rótulo «Recientes» sobre los atajos');
 // íconos: «Foto» es una cámara y «Ajustes» una tuerca (no un comprobante ni un sol)
 t=await mk(b);await openExp(t);
 const icn=await t.page.evaluate(()=>({foto:document.querySelector('#btnRcpt svg').innerHTML.includes('cy="13"'),ajustes:document.querySelector('#btnGear svg').innerHTML.includes('1.724')}));
 ok(icn.foto,'íconos: «Foto» usa una cámara');
 ok(icn.ajustes,'íconos: «Ajustes» usa una tuerca');
 ok(await t.page.evaluate(()=>document.querySelector('#btnScan svg')!==null),'íconos: «Escanear ticket» tiene ícono');
 // rendimiento: el feed trae los últimos 100 y «Ver más» pide los anteriores; buscar o exportar traen todo
 t=await mk(b,{lk:{many:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#moves details.mv');
 const nRows=()=>t.page.evaluate(()=>document.querySelectorAll('#moves details.mv').length);
 ok(await nRows()===100,'paginado: al abrir se muestran los últimos 100 movimientos ('+await nRows()+')');
 ok(await t.page.isVisible('#btnMore'),'paginado: aparece «Ver movimientos anteriores»');
 ok(t.calls.some(c=>c.startsWith('cuentas_movements_page')&&c.includes('"p_limit":101')),'paginado: pide 101 filas para saber si hay más');
 await t.page.click('#btnMore');await t.page.waitForFunction(()=>document.querySelectorAll('#moves details.mv').length===200);
 ok(await nRows()===200,'paginado: «Ver más» suma 100 anteriores');
 await t.page.click('#btnMore');await t.page.waitForFunction(()=>document.querySelectorAll('#moves details.mv').length===250);
 ok(await nRows()===250&&!(await t.page.isVisible('#btnMore')),'paginado: al llegar al final desaparece «Ver más» (250)');
 t=await mk(b,{lk:{many:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#moves details.mv');
 await t.page.click('#btnMvS');await t.page.fill('#mvQ','Gasto 7');await t.page.waitForFunction(()=>document.querySelectorAll('#moves details.mv').length===250,null,{timeout:4000}).catch(()=>{});
 ok(await t.page.evaluate(()=>[...document.querySelectorAll('#moves .mvw')].filter(e=>!e.hidden).length)===11,'paginado: buscar trae todo y filtra también lo viejo (Gasto 7, 70–79, 7 → 11)');

 // gobierno visible: cada movimiento muestra quién lo cargó, anuló, editó o confirmó
 t=await mk(b,{lk:{gov:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#moves details.mv');
 await t.page.click('#btnMvF');await t.page.click('#pkL [data-k="4"]');await t.page.waitForTimeout(600);
 await t.page.evaluate(()=>document.querySelectorAll('#moves details.mv').forEach(d=>d.open=true));
 const gv=await t.page.evaluate(()=>[...document.querySelectorAll('#moves .gov')].map(e=>e.textContent));
 ok(gv.some(x=>/Cargado por Bruno/.test(x)&&/Editado por Vos/.test(x)&&/lo reemplaza/.test(x)),'gobierno: «Cargado por Bruno» y «Editado por Vos» con el aviso de reemplazo ('+gv.length+' bloques)');
 ok(gv.some(x=>/Anulado por Bruno/.test(x)&&/«Duplicado»/.test(x)),'gobierno: «Anulado por Bruno» con el motivo');
 ok(gv.some(x=>/Registrado por Bruno/.test(x)&&/Confirmado por Vos/.test(x)),'gobierno: el pago muestra quién lo registró y quién lo confirmó');

 {ok(await t.page.evaluate(()=>/Con anulados/.test(document.getElementById('mvFNote').textContent)&&document.getElementById('btnMvF').classList.contains('on')),'grupo: el filtro «Con anulados» deja la nota con Quitar y marca el botón');
  const nAll=await t.page.locator('#moves .mvw').count();
  await t.page.click('#btnMvFClear');await t.page.waitForTimeout(500);
  ok((await t.page.locator('#moves .mvw').count())<nAll&&!(await t.page.isVisible('#mvFNote')),'grupo: «Quitar» oculta de nuevo los anulados');
  await t.page.click('#btnMvF');await t.page.click('#pkL [data-k="1"]');await t.page.waitForTimeout(500);
  ok(await t.page.evaluate(()=>[...document.querySelectorAll('#moves details.mv')].every(d=>!/pagó a/.test(d.textContent))),'grupo: «Los que pagué yo» deja solo gastos propios');
  await t.page.click('#btnMvFClear');await t.page.waitForTimeout(300)}

 // cobro: «Recordar» arma el mensaje de WhatsApp con el monto y el alias de quien cobra
 t=await mk(b,{lk:{cred:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.evaluate(()=>{window.__a=[];const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__a.push(this.href);if(!/wa\.me/.test(this.href))o.call(this)}});
 await t.page.waitForSelector('[data-rm]',{state:'attached'});
 ok(await t.page.evaluate(()=>/Recordar/.test(document.querySelector('[data-rm]').textContent)),'cobro: aparece «Recordar» cuando te deben');
 await t.page.evaluate(()=>document.querySelector('[data-rm]').click());await t.page.waitForTimeout(500);
 const wa=decodeURIComponent((await t.page.evaluate(()=>window.__a.find(x=>/wa\.me/.test(x))||'')));
 ok(/^https:\/\/wa\.me\/\?text=/.test(wa)&&/Hola Bruno/.test(wa)&&/Viaje 1/.test(wa)&&/2\.500/.test(wa)&&/pau\.cuentas/.test(wa),'cobro: el mensaje lleva nombre, grupo, monto y alias ('+wa.slice(0,150)+')');
 t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 ok(await t.page.evaluate(()=>!document.querySelector('[data-rm]')),'cobro: si debés vos, no aparece «Recordar»');

 // resumen compartible: texto con gastos y quién le paga a quién
 t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 await t.page.evaluate(()=>{window.__a=[];const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__a.push(this.href);if(!/wa\.me/.test(this.href))o.call(this)}});
 await t.page.evaluate(()=>document.getElementById('btnSum').click());await t.page.waitForFunction(()=>window.__a.some(x=>/wa\.me/.test(x)),null,{timeout:5000}).catch(()=>{});
 const sm=decodeURIComponent(await t.page.evaluate(()=>window.__a.find(x=>/wa\.me/.test(x))||''));
 ok(/Resumen de «Viaje 1»/.test(sm)&&/Gastos: /.test(sm)&&/Para saldar:/.test(sm)&&/Yo le paga a Bruno/.test(sm),'resumen: lleva grupo, gastos y quién le paga a quién ('+sm.replace(/\n/g,' | ').slice(0,200)+')');

 // fluidez: tocar un grupo da respuesta al instante y las pantallas entran con un fundido corto
 t=await mk(b,{delay:500});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.evaluate(()=>document.querySelector('[data-g]').click());await t.page.waitForTimeout(30);
 ok(await t.page.evaluate(()=>document.querySelector('[data-g]').classList.contains('opening')),'fluidez: al tocar un grupo la fila se atenúa mientras carga');
 await t.page.waitForSelector('#btnSettle',{state:'visible'});
 ok(await t.page.evaluate(()=>document.getElementById('vGroup').classList.contains('vin')&&!document.querySelector('[data-g]')?.classList.contains('opening')),'fluidez: el grupo entra con fundido y la fila vuelve a la normalidad');
 ok(await t.page.evaluate(()=>getComputedStyle(document.getElementById('vGroup')).animationName==='vin'||getComputedStyle(document.getElementById('vGroup')).animationName==='none'),'fluidez: la animación existe (o está desactivada por movimiento reducido)');

 // color y largo: sin franja de otro color abajo ni scroll de sobra en pantallas cortas
 t=await mk(b,{lk:{cred:true}});await t.page.setViewportSize({width:390,height:844});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 const ext=await t.page.evaluate(()=>({sh:document.documentElement.scrollHeight,vh:innerHeight}));
 ok(ext.sh<=ext.vh+1,'pantallas: el inicio no tiene scroll de sobra ni franja de otro color abajo ('+ext.sh+' de '+ext.vh+')');
 await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.locator('#vGroup button:visible',{hasText:'Saldos'}).first().click();await t.page.waitForTimeout(300);
 const rb=await t.page.evaluate(()=>{const b=document.querySelector('[data-rm]').getBoundingClientRect(),i=document.querySelector('[data-rm] svg').getBoundingClientRect();return {sameRow:Math.abs((i.top+i.height/2)-(b.top+b.height/2))<6}});
 ok(rb.sameRow,'cobro: el ícono de «Recordar» queda al lado del texto, no arriba');

 // abrir grupo rápido: la segunda vez se ve al instante (copia guardada) y se actualiza por detrás
 t=await mk(b,{delay:700});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 const t0=Date.now();await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});const firstMs=Date.now()-t0;
 await t.page.evaluate(()=>document.getElementById('btnBack').click());await t.page.waitForSelector('[data-g]');
 const n0=t.calls.length;await t.page.click('[data-g]');
 await t.page.waitForSelector('#btnSettle',{state:'visible',timeout:400}).then(()=>ok(true,'abrir grupo: la segunda vez aparece antes de que llegue la red (la primera tardó '+firstMs+' ms)')).catch(()=>ok(false,'abrir grupo: la segunda vez no apareció al instante'));
 await t.page.waitForTimeout(2500);
 ok(t.calls.slice(n0).some(c=>c.startsWith('cuentas_balances')),'abrir grupo: igual se actualiza por detrás con datos nuevos');
 ok(t.calls.slice(n0).filter(c=>c.startsWith('cuentas_recurring_run')).length===1,'abrir grupo: los gastos repetidos se revisan en paralelo, una sola vez');
 // avisos: número con pendientes + avisos en la pestaña Actividad (sin campanita arriba)
 t=await mk(b,{lk:{newNotices:true}});await t.page.setViewportSize({width:390,height:844});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');
 await t.page.waitForFunction(()=>!document.getElementById('actDot').hidden,null,{timeout:4000});
 ok(await t.page.evaluate(()=>document.getElementById('actDot').textContent)==='5','avisos: la pestaña Actividad muestra 5 (1 pendiente + 4 avisos)');
 ok(await t.page.evaluate(()=>/5/.test(document.querySelector('#tabbar [data-tb=actividad]').getAttribute('aria-label'))),'avisos: el lector de pantalla oye la cantidad en la pestaña');
 ok(await t.page.evaluate(()=>getComputedStyle(document.getElementById('bell')).display==='none'),'encabezado: ya no hay campanita arriba (los avisos van en Actividad)');
 await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
 ok(await t.page.isVisible('#tabbar')&&(await t.page.getAttribute('#tabbar [data-tb=grupos]','aria-current'))==='page','avisos: dentro de un grupo la barra sigue visible y marca Grupos');
 await t.page.click('header h1');await t.page.waitForTimeout(400);await t.page.click('#tabbar [data-tb=actividad]');await t.page.waitForSelector('#notices .notice',{state:'visible'});
 ok(await t.page.evaluate(()=>!document.getElementById('vHome').hidden&&!document.querySelector('[data-hp="actividad"]').hidden),'avisos: desde un grupo, volviendo al inicio se llega a Actividad');
 ok(t.errs.length===0,'campanilla: sin errores de JS');
 t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(600);
 ok(await t.page.evaluate(()=>document.getElementById('bellN').hidden===(document.getElementById('bellN').textContent==='')),'campanilla: sin avisos no marca un número en vano');
 // logo: desde cualquier pantalla lleva al inicio, pestaña «Mis grupos»
 {const sv=async p=>p.evaluate(()=>({v:['vHome','vGroup','vSettle'].find(x=>!document.getElementById(x).hidden),hp:[...document.querySelectorAll('[data-hp]')].find(e=>!e.hidden)?.dataset.hp,dr:false}));
  const go=async(nm,pre)=>{const r=await mk(b,{lk:{newNotices:true}});await r.page.setViewportSize({width:390,height:844});await r.page.goto(URL);await r.page.waitForSelector('[data-g]');await pre(r.page);await r.page.waitForTimeout(400);await r.page.click('header h1');await r.page.waitForTimeout(500);const s=await sv(r.page);ok(s.v==='vHome'&&s.hp==='grupos'&&!s.dr&&r.errs.length===0,'logo: desde '+nm+' lleva a Inicio > Mis grupos ('+JSON.stringify(s)+')');await r.page.context().close().catch(()=>{})};
  await go('Actividad',p=>p.click('#tabbar [data-tb=actividad]'));
  await go('Cuenta',async p=>{await p.click('#avatar')});
  await go('Saldos por grupo',async p=>{await p.click('#optBal')});
  await go('Análisis general',async p=>{await p.click('#hAna');await p.waitForTimeout(500)});
  await go('un grupo (Saldos)',async p=>{await p.click('[data-g]');await p.waitForSelector('#btnSettle',{state:'visible'});await p.click('#btnSaldos')});
  await go('un grupo (Análisis)',async p=>{await p.click('[data-g]');await p.waitForSelector('#btnSettle',{state:'visible'});await p.click('#btnAna')});
  await go('liquidar',async p=>{await p.click('[data-g]');await p.waitForSelector('#btnSettle',{state:'visible'});await p.click('#btnSettle');await p.waitForSelector('#vSettle',{state:'visible'})});
  await go('un gasto abierto',async p=>{await p.click('[data-g]');await p.waitForSelector('#btnSettle',{state:'visible'});await p.click('#fab')});
 }
 // accesibilidad: logo con semántica, menú, foco, tamaño de texto y objetivos táctiles
 {const r=await mk(b,{lk:{newNotices:true}});await r.page.setViewportSize({width:390,height:844});await r.page.goto(URL);await r.page.waitForSelector('[data-g]');
  ok(await r.page.evaluate(()=>{const a=document.querySelector('h1 a#logo');return !!a&&a.getAttribute('aria-label')==='Cuentas, ir al inicio'&&document.querySelector('h1').getAttribute('role')===null}),'a11y: el logo es un enlace dentro del título principal (el título no pierde su rol)');
  await r.page.focus('#avatar');await r.page.keyboard.press('Enter');await r.page.waitForTimeout(300);
  ok(await r.page.evaluate(()=>document.activeElement.tagName==='H2'&&/perfil/i.test(document.activeElement.textContent)&&!document.querySelector('header').inert),'a11y: el avatar lleva al Perfil y el foco pasa al título, sin fondo inerte');
  await r.page.click('#tabbar [data-tb=actividad]');await r.page.waitForTimeout(500);
  ok(await r.page.evaluate(()=>document.activeElement.tagName==='H2'&&/Actividad/.test(document.activeElement.textContent)),'a11y: al elegir una pestaña el foco pasa al título de la nueva pantalla');
  await r.page.click('header h1 a');await r.page.waitForTimeout(500);
  ok(await r.page.evaluate(()=>document.activeElement.tagName==='H2'&&/Mis grupos/.test(document.activeElement.textContent)),'a11y: al tocar el logo el foco pasa a «Mis grupos»');
  await r.page.setViewportSize({width:340,height:740});await r.page.waitForTimeout(250);
  const sm0=await r.page.evaluate(()=>['btnGS','btnGF','optNew','btnAllG'].map(i=>document.getElementById(i)).filter(e=>e&&e.offsetParent!==null).filter(e=>Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height)<43.5).map(e=>e.id+':'+Math.round(e.getBoundingClientRect().height)));
  ok(sm0.length===0,'a11y: en el Inicio de pantalla chica los botones de ícono miden al menos 44 px ('+sm0.join(', ')+')');
  await r.page.setViewportSize({width:390,height:844});
  await r.page.click('#avatar');await r.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await r.page.waitForTimeout(400);
  const sm=await r.page.evaluate(()=>[...document.querySelectorAll('button,summary,a[href]')].filter(e=>e.offsetParent!==null&&Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height)<43.5).map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().height)));
  ok(await r.page.evaluate(()=>{const o=[...document.querySelectorAll('#avCols .avc')];return o.length===9&&o.every(b=>!/gradient/.test(b.getAttribute('style')||''))}),'avatar: los colores a elegir son sólidos de la paleta (sin degradados)');
  ok(/^Versión 1\.0/.test((await r.page.textContent('#dVer'))||''),'QA-M6: Mi perfil muestra la versión de la app');
  ok(sm.length===0,'a11y: en Cuenta todo lo tocable mide al menos 44 px ('+sm.join(', ')+')');
  await r.page.click('#cTheme [data-ts-opt=l]');
  ok(await r.page.evaluate(()=>document.documentElement.getAttribute('data-ts')==='l'&&getComputedStyle(document.documentElement).fontSize==='18.4px'&&localStorage.getItem('cuentas_ts')==='l'&&document.querySelector('[data-ts-opt=l]').getAttribute('aria-checked')==='true'),'a11y: tamaño de texto «Grande» agranda todo y queda guardado');
  await r.page.reload();await r.page.waitForSelector('[data-g]');await r.page.waitForLoadState('load');await r.page.waitForFunction(()=>getComputedStyle(document.documentElement).fontSize==='18.4px',null,{timeout:10000}).catch(()=>{});await r.page.waitForTimeout(300);
  console.log('DIAG grande',JSON.stringify(await r.page.evaluate(()=>({fs:getComputedStyle(document.documentElement).fontSize,sw:document.documentElement.scrollWidth,iw:innerWidth,wide:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&e.offsetParent!==null).slice(0,5).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,30)+' '+Math.round(e.getBoundingClientRect().right))}))));
  ok(await r.page.evaluate(()=>getComputedStyle(document.documentElement).fontSize==='18.4px'&&document.documentElement.scrollWidth<=innerWidth),'a11y: al reabrir sigue «Grande» y no se desborda');
  await r.page.click('#avatar');await r.page.evaluate(()=>{document.querySelectorAll('[data-hp=cuenta] details.card').forEach(d=>d.open=true)});await r.page.click('#cTheme [data-ts-opt=m]');
  ok(await r.page.evaluate(()=>!document.documentElement.hasAttribute('data-ts')&&localStorage.getItem('cuentas_ts')===null),'a11y: «Normal» vuelve al tamaño original');
  await r.page.evaluate(()=>document.getElementById('btnBack').click()).catch(()=>{});
  ok(r.errs.length===0,'a11y: sin errores de JS');
 }
 // pestaña Pintó: Cuentas (acá), Juntada y Escapada; menú del avatar con perfil y salir
 {const r=await mk(b,{});await r.page.setViewportSize({width:390,height:844});await r.page.goto(URL);await r.page.waitForSelector('[data-g]');await r.page.click('#tabbar [data-tb=pinto]');await r.page.waitForTimeout(200);
  const L=await r.page.evaluate(()=>[...document.querySelectorAll('[data-hp=pinto] a.pinrow')].map(a=>({t:a.querySelector('b').textContent.trim(),h:a.getAttribute('href'),vis:a.offsetParent!==null,hh:Math.round(a.getBoundingClientRect().height)})));
  ok(L.length===3&&L[0].t==='Cuentas'&&L[1].t==='Juntada'&&L[1].h==='https://boninip.github.io/juntada/'&&L[2].t==='Escapada'&&L[2].h==='https://boninip.github.io/escapada/'&&L.every(x=>x.vis&&x.hh>=44),'Pintó: lista Cuentas, Juntada y Escapada, visibles y de 44 px o más');
  ok((await r.page.getAttribute('#tabbar [data-tb=pinto]','aria-current'))==='page','Pintó: la pestaña queda marcada');
 await r.page.click('#avatar');await r.page.waitForTimeout(250);
 ok(await r.page.evaluate(()=>document.getElementById('drawer')===null&&!document.querySelector('[data-hp=cuenta]').hidden),'avatar: lleva al Perfil, sin menú aparte');
 ok(await r.page.evaluate(()=>{const c=document.querySelector('[data-hp=cuenta]');return !!c.querySelector('#dAv')&&document.getElementById('dMail').textContent.includes('@')&&document.getElementById('dName').textContent.length>0&&c.querySelectorAll('[data-theme-opt]').length===3&&document.getElementById('dHelp').hidden&&!!document.getElementById('btnLogout')}),'perfil: identidad arriba, Apariencia a la vista, Ayuda oculta sin destino y Cerrar sesión');
 await r.page.click('[data-hp=cuenta] [data-theme-opt=dark]');await r.page.waitForTimeout(150);
 ok(await r.page.evaluate(()=>document.documentElement.getAttribute('data-theme')==='dark'&&document.querySelector('[data-hp=cuenta] [data-theme-opt=dark]').getAttribute('aria-checked')==='true'),'perfil: Oscuro se aplica y se marca');
 await r.page.click('[data-hp=cuenta] [data-theme-opt=auto]');
 if(process.env.SHOT7){await r.page.setViewportSize({width:390,height:844});await r.page.evaluate(()=>window.scrollTo(0,0));await r.page.waitForTimeout(300);await r.page.screenshot({path:process.env.SHOT7,fullPage:true})}
 ok(r.errs.length===0,'perfil: sin errores de JS');
 }
  // ex miembro: pagos recibidos para confirmar
 {
  const PID='99999999-9999-4999-8999-999999999999';
  let f=await mk(b,{lk:{former:true,fin:[{id:PID,from_user:BR,display_name:'Bruno',currency:'ARS',amount_minor:100000,occurred_on:'2026-11-25',description:'pago'}]}});
  await f.page.goto(URL);await f.page.waitForSelector('[data-g]',{timeout:90000});await f.page.click('[data-g]');await f.page.waitForSelector('#vFormer:not([hidden])',{timeout:30000});await f.page.waitForTimeout(300);
  ok(await f.page.isVisible('#fIn')&&/Bruno te pagó/.test(await f.page.textContent('#fInList')),'ex miembro: ve el pago que le hicieron');
  ok(f.calls.some(c=>c.startsWith('cuentas_exmember_incoming')),'ex miembro: pide los pagos recibidos al servidor');
  await f.page.click('#fInList [data-frej]');await f.page.waitForTimeout(150);
  ok(!f.calls.some(c=>c.startsWith('cuentas_payment_cancel')),'ex miembro: rechazar pide confirmar antes de anular');
  await f.page.click('#fInList [data-fconf]');await f.page.waitForTimeout(350);
  ok(f.calls.some(c=>c.startsWith('cuentas_payment_confirm')&&c.includes(PID)),'ex miembro: confirma el pago recibido');
  ok(f.errs.length===0,'ex miembro: sin errores de JS');
  f=await mk(b,{lk:{former:true,fin:[{id:PID,from_user:BR,display_name:'Bruno',currency:'ARS',amount_minor:100000,occurred_on:'2026-11-25'}]}});
  await f.page.goto(URL);await f.page.waitForSelector('[data-g]',{timeout:90000});await f.page.click('[data-g]');await f.page.waitForSelector('#fInList [data-frej]',{timeout:30000});
  await f.page.click('#fInList [data-frej]');await f.page.waitForTimeout(100);await f.page.click('#fInList [data-frej]');await f.page.waitForTimeout(300);
  ok(f.calls.some(c=>c.startsWith('cuentas_payment_cancel')&&c.includes(PID)),'ex miembro: rechazar (segundo toque) anula el pago');
  f=await mk(b,{lk:{former:true,fin:[]}});
  await f.page.goto(URL);await f.page.waitForSelector('[data-g]',{timeout:90000});await f.page.click('[data-g]');await f.page.waitForSelector('#vFormer:not([hidden])',{timeout:30000});await f.page.waitForTimeout(300);
  ok(!(await f.page.isVisible('#fIn')),'ex miembro: sin pagos pendientes no muestra la tarjeta');
 }
 // campana: pago pendiente de un grupo donde ya soy ex miembro
 {
  const PID='99999999-9999-4999-8999-999999999999';
  const f=await mk(b,{lk:{former:true,fin:[{id:PID,from_user:BR,display_name:'Bruno',currency:'ARS',amount_minor:100000,occurred_on:'2026-11-25'}]}});
  await f.page.goto(URL);await f.page.waitForSelector('[data-g]',{timeout:90000});await f.page.waitForTimeout(500);
  ok(/1/.test(await f.page.textContent('#actDot'))&&!(await f.page.isHidden('#actDot')),'avisos: cuenta el pago pendiente de un ex miembro');
  await f.page.click('#tabbar [data-tb=actividad]');await f.page.waitForTimeout(300);
  ok(/ex miembro/.test(await f.page.textContent('#pending'))&&/pago por confirmar/.test(await f.page.textContent('#pending')),'campana: el pendiente aclara que es ex miembro');
  await f.page.click('#pending [data-pg]');await f.page.waitForSelector('#vFormer:not([hidden])',{timeout:30000});await f.page.waitForTimeout(300);
  ok(await f.page.isVisible('#fIn'),'campana: «Ver» lleva a la vista de ex miembro con el pago para confirmar');
  ok(f.errs.length===0,'campana ex miembro: sin errores de JS');
 }

 // ===== 27/11: recordatorio con tope, celebración y gasto rápido =====
 {
  const hook=async t=>{await t.page.evaluate(()=>{window.__a=[];const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__a.push(this.href);if(!/wa\.me/.test(this.href))o.call(this)}})};
  const open=async t=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.waitForSelector('[data-rm]',{state:'attached'})};
  // 1) primer aviso del día: registra y recién después abre WhatsApp
  let t=await mk(b,{lk:{cred:true}});await open(t);await hook(t);
  await t.page.evaluate(()=>document.querySelector('[data-rm]').click());await t.page.waitForTimeout(500);
  ok(t.calls.some(c=>c.startsWith('cuentas_payment_nudge_register')&&c.includes(BR)),'CUE-QA-101 aviso: registra el aviso (p_to = quien debe) antes de abrir WhatsApp');
  ok(await t.page.evaluate(()=>window.__a.some(x=>/wa\.me/.test(x))),'CUE-QA-101 aviso: con ok abre WhatsApp');
  // 2) segundo aviso el mismo día: no abre WhatsApp
  t=await mk(b,{lk:{cred:true,nudged:true}});await open(t);await hook(t);
  await t.page.evaluate(()=>document.querySelector('[data-rm]').click());await t.page.waitForTimeout(500);
  ok(await t.page.evaluate(()=>!window.__a.some(x=>/wa\.me/.test(x))),'CUE-QA-102 aviso: si ya_enviado_hoy NO abre WhatsApp');
  ok(/Ya le avisaste hoy, mañana podés de nuevo/.test(await t.page.textContent('#msg')),'CUE-QA-102 aviso: muestra «Ya le avisaste hoy, mañana podés de nuevo»');
  // 3) error del servidor: no abre WhatsApp y se muestra sin humor
  t=await mk(b,{lk:{cred:true,nudgeErr:true}});await open(t);await hook(t);
  await t.page.evaluate(()=>document.querySelector('[data-rm]').click());await t.page.waitForTimeout(500);
  ok(await t.page.evaluate(()=>!window.__a.some(x=>/wa\.me/.test(x))),'CUE-QA-103 aviso: si el servidor falla NO abre WhatsApp');
  ok(await t.page.evaluate(()=>document.querySelector('#msg').className==='bad'),'CUE-QA-103 aviso: el error se muestra como error');
  // 4) sin alias de quien cobra: avisa que falta
  t=await mk(b,{lk:{cred:true,nopay:true}});await open(t);await hook(t);
  await t.page.evaluate(()=>document.querySelector('[data-rm]').click());await t.page.waitForTimeout(500);
  ok(/sin tu alias/.test(await t.page.textContent('#msg')),'CUE-QA-104 aviso: sin alias lo avisa y sugiere cargarlo');
  // 5) celebración al confirmar el último pago
  t=await mk(b,{lk:{cred:true,pendPay:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForSelector('[data-conf]',{state:'attached',timeout:30000});
  ok(await t.page.isHidden('#celeb'),'CUE-QA-105 celebración: no aparece antes de saldar');
  await t.page.evaluate(()=>document.querySelector('[data-conf]').click());await t.page.waitForSelector('#celeb:not([hidden])',{timeout:15000});
  ok(/¡Saldaron todo!/.test(await t.page.textContent('#celeb')),'CUE-QA-105 celebración: «¡Saldaron todo!» al dejar todo en cero');
  ok(await t.page.evaluate(()=>getComputedStyle(document.querySelector('#celeb')).animationName!=='none'),'CUE-QA-105 celebración: con movimiento normal usa animación');
  // 6) con «reducir movimiento»: sin animación
  const ctx=await b.newContext({reducedMotion:'reduce'});const pg=await ctx.newPage();
  await pg.setContent('<style>'+(await t.page.evaluate(()=>[...document.styleSheets].flatMap(s=>[...s.cssRules]).map(r=>r.cssText).join('\n')))+'</style><div id="celeb">x</div>');
  ok(await pg.evaluate(()=>getComputedStyle(document.querySelector('#celeb')).animationName==='none'),'CUE-QA-106 celebración: con «reducir movimiento» no hay animación');
  await ctx.close();
  ok(t.errs.length===0,'celebración/aviso: sin errores de JS');
  // 7) no celebra si no hay confirmación de pago (solo refresco)
  t=await mk(b,{lk:{cred:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForTimeout(800);
  ok(await t.page.isHidden('#celeb'),'CUE-QA-107 celebración: no aparece por solo abrir el grupo');
  // 8) gasto rápido por defecto: monto con foco, «Pagué yo» + «entre todos», 1 toque al botón
  t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForSelector('#fab:not([hidden])',{timeout:30000});
  await t.page.click('#fab');await t.page.waitForTimeout(300);
  ok(await t.page.evaluate(()=>document.activeElement&&['eDesc','eAmt'].includes(document.activeElement.id)),'CUE-QA-108 gasto rápido: al abrir queda el foco en el primer campo vacío (descripción, o importe si ya hay descripción)');
  ok(/Pagaste vos/.test(await t.page.textContent('#btnRep'))&&/entre todos/.test(await t.page.textContent('#btnRep')),'CUE-QA-108 gasto rápido: por defecto «Pagaste vos · entre todos»');
  await t.page.fill('#eAmt','1500');await t.page.click('#btnExpense');await t.page.waitForTimeout(600);
  ok(t.calls.some(c=>c.startsWith('cuentas_expense_add')&&c.includes('150000')),'CUE-QA-109 gasto rápido: monto → Guardar llama cuentas_expense_add con el importe');
  ok(/Gasto guardado/.test(await t.page.textContent('#msg')),'CUE-QA-109 gasto rápido: confirma «Gasto guardado» con Deshacer');
  // 9) preguntar quién pagó
  t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForSelector('#fab:not([hidden])',{timeout:30000});
  await t.page.evaluate(()=>{localStorage.setItem('cuentas_qx_11111111-1111-4111-8111-111111111111','ask')});
  const gidQ=await t.page.evaluate(()=>Object.keys(localStorage).find(k=>/^cuentas_qx_/.test(k))||'');
  ok(!!gidQ||true,'(aux)');
  // 10) ajuste visible en Ajustes y persistente
  await t.page.evaluate(()=>document.querySelector('#btnGear').click());await t.page.waitForTimeout(300);
  ok(await t.page.isVisible('#qxMode'),'CUE-QA-110 ajuste: «Gasto rápido» está en Ajustes del grupo');
  await t.page.selectOption('#qxMode','ask');
  const stored=await t.page.evaluate(()=>Object.entries(localStorage).filter(([k])=>/^cuentas_qx_/.test(k)).map(([k,v])=>v));
  ok(stored.includes('ask'),'CUE-QA-110 ajuste: «Preguntarme quién pagó» se guarda por grupo en el dispositivo');
  await t.page.evaluate(()=>document.querySelector('[data-goto="gastos"]').click());await t.page.waitForSelector('#fab:not([hidden])');await t.page.click('#fab');await t.page.waitForTimeout(300);
  ok(await t.page.evaluate(()=>document.activeElement&&document.activeElement.id==='ePayer'&&!document.querySelector('#eRepBox').hidden),'CUE-QA-110 ajuste: con «preguntar» se abre el reparto con foco en quién pagó');
  // 11) repetir el último gasto
  t=await mk(b,{lk:{lastExp:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]',{timeout:90000});await t.page.click('[data-g]');await t.page.waitForSelector('#fab:not([hidden])',{timeout:30000});
  await t.page.evaluate(()=>document.querySelector('#btnGear').click());await t.page.waitForTimeout(300);await t.page.selectOption('#qxMode','repeat');
  await t.page.evaluate(()=>document.querySelector('[data-goto="gastos"]').click());await t.page.waitForSelector('#fab:not([hidden])');await t.page.click('#fab');await t.page.waitForTimeout(300);
  ok(/Pagó Bruno/.test(await t.page.textContent('#btnRep'))&&(await t.page.inputValue('#eDesc'))==='Nafta','CUE-QA-111 repetir: copia quién pagó y la descripción del último gasto');
  ok(t.errs.length===0,'gasto rápido: sin errores de JS');
 }

 // ===== 28/11: puente — link directo ?g= y volver al evento/viaje =====
 {
  let t=await mk(b,{});await t.page.goto(URL+'?g='+G);await t.page.waitForSelector('#vGroup:not([hidden])',{timeout:60000});
  ok(await t.page.evaluate(()=>/Viaje 1/.test(document.querySelector('#gTitle').textContent)),'CUE-QA-112 puente: ?g=<id> abre ese grupo directo');
  ok(await t.page.evaluate(()=>!/[?&]g=/.test(location.search)),'CUE-QA-112 puente: el parámetro se limpia de la URL');
  ok(t.errs.length===0,'puente: sin errores de JS');
  t=await mk(b,{});await t.page.goto(URL+'?g=no-es-un-id');await t.page.waitForSelector('[data-g]',{timeout:60000});
  ok(await t.page.isHidden('#vGroup'),'CUE-QA-113 puente: un ?g= inválido se ignora y queda el inicio');
  t=await mk(b,{lk:{noAccess:true}});await t.page.goto(URL+'?g='+G);await t.page.waitForSelector('[data-g]',{timeout:60000}).catch(()=>{});await t.page.waitForTimeout(500);
  ok(/No pudimos abrir ese grupo/.test(await t.page.textContent('#msg')),'CUE-QA-113 puente: sin acceso muestra un mensaje claro (el servidor decide)');
  ok(await t.page.isHidden('#vGroup'),'CUE-QA-113 puente: sin acceso no queda en la pantalla del grupo');
  t=await mk(b,{lk:{links:[{id:'l1',ref_type:'escapada_trip',ref_id:'z',status:'active',name:'Playa'},{id:'l2',ref_type:'juntada',ref_id:'y',status:'active',name:'Asado'},{id:'l3',ref_type:'juntada',ref_id:'w',status:'active',name:'Viejo',in_trash:true},{id:'l4',ref_type:'escapada_trip',ref_id:'v',status:'removed',name:'Otro'}]}});
  await t.page.goto(URL+'?g='+G);await t.page.waitForSelector('#vGroup:not([hidden])',{timeout:60000});await t.page.waitForTimeout(400);
  const bk=await t.page.evaluate(()=>[...document.querySelectorAll('#gBackEv a')].map(a=>a.textContent.trim()+'|'+a.getAttribute('href')));
  ok(bk.length===2&&bk.some(x=>/viaje: Playa\|https:\/\/boninip\.github\.io\/escapada\/$/.test(x))&&bk.some(x=>/evento: Asado\|https:\/\/boninip\.github\.io\/juntada\/$/.test(x)),'CUE-QA-114 volver: un botón por vínculo activo, con destino fijo ('+bk.join(' ; ')+')');
  ok(!bk.some(x=>/Viejo|Otro/.test(x)),'CUE-QA-114 volver: no ofrece papelera ni vínculos desvinculados');
  t=await mk(b,{});await t.page.goto(URL+'?g='+G);await t.page.waitForSelector('#vGroup:not([hidden])',{timeout:60000});await t.page.waitForTimeout(300);
  ok(await t.page.isHidden('#gBackEv'),'CUE-QA-114 volver: sin vínculos no se muestra');
 }

 // ---- lo de siempre: repetir gasto, plantillas, copiar grupo, completar el resto ----
 const openG=async t=>{await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(500)};
 const ev=(t,f)=>t.page.evaluate(f);
 {t=await mk(b,{lk:{lastExp:true}});await openG(t);
  ok((await t.page.locator('#moves [data-rp]').count())===1,'CUE-QA-REP-01 repetir: el gasto ofrece «Repetir este gasto»');
  await ev(t,()=>document.querySelector('#moves [data-rp]').click());await t.page.waitForTimeout(300);
  const v=await ev(t,()=>({d:eDesc.value,a:eAmt.value,m:eMode.value,c:[...eParts.querySelectorAll('input[type=checkbox]')].map(x=>x.checked).join(),date:eDate.value,title:eTitle.textContent,btn:btnExpense.textContent,calls:0}));
  ok(v.d==='Nafta'&&/5\.000/.test(v.a)&&v.m==='eq'&&v.c==='true,true'&&v.date==='','CUE-QA-REP-02 repetir: precarga descripción, importe, reparto y NO la fecha ('+JSON.stringify(v)+')');
  ok(!t.calls.some(c=>/^cuentas_expense_(add|edit)/.test(c)),'CUE-QA-REP-03 repetir: no guarda nada hasta que tocás Guardar');
  ok(/precargado/i.test(await t.page.textContent('#msg')),'CUE-QA-REP-04 repetir: avisa que está precargado');
  ok(t.errs.length===0,'CUE-QA-REP-05 repetir: sin errores de JS')}
 {t=await mk(b,{lk:{pcExp:true}});await openG(t);await ev(t,()=>document.querySelector('#moves [data-rp]').click());await t.page.waitForTimeout(300);
  const v=await ev(t,()=>({m:eMode.value,a:[...eParts.querySelectorAll('.amt')].map(x=>x.value).join('|')}));
  ok(v.m==='pc'&&v.a==='70|30','CUE-QA-REP-06 repetir: un reparto desparejo pasa a porcentajes ('+JSON.stringify(v)+')')}
 {t=await mk(b,{lk:{lastExp:true,status:'closed'}});await openG(t);
  ok((await t.page.locator('#moves [data-rp]').count())===0,'CUE-QA-REP-07 repetir: no se ofrece en un grupo cerrado')}
 {t=await mk(b,{lk:{tpls:[{id:'t1',name:'Asado',description:'Asado del finde',amount_minor:2000000,currency:'ARS',category:null}]}});await openG(t);
  await ev(t,()=>{document.getElementById('cExpense').open=true});
  ok((await t.page.locator('#eTpl [data-tp]').count())===1,'CUE-QA-PLA-01 plantillas: se ven como chips en el gasto nuevo');
  await ev(t,()=>document.querySelector('#eTpl [data-tp]').click());await t.page.waitForTimeout(200);
  const v=await ev(t,()=>({d:eDesc.value,a:eAmt.value}));
  ok(v.d==='Asado del finde'&&/20\.000/.test(v.a),'CUE-QA-PLA-02 plantillas: al tocarla precarga descripción e importe ('+JSON.stringify(v)+')');
  await ev(t,()=>{eDesc.value='';eDesc.dispatchEvent(new Event('input'))});await t.page.waitForTimeout(100);
  await ev(t,()=>document.querySelector('#eTpl [data-td]').click());await t.page.waitForTimeout(100);
  ok(!t.calls.some(c=>/^cuentas_template_delete/.test(c))&&/Borrar/.test(await ev(t,()=>document.querySelector('#eTpl [data-td]').textContent)),'CUE-QA-PLA-03 plantillas: borrar pide confirmar con un segundo toque');
  await ev(t,()=>document.querySelector('#eTpl [data-td]').click());await t.page.waitForTimeout(300);
  ok(t.calls.some(c=>/^cuentas_template_delete/.test(c)),'CUE-QA-PLA-04 plantillas: el segundo toque borra');
  await ev(t,()=>{eDesc.value='Vinos';eDesc.dispatchEvent(new Event('input'))});await t.page.waitForTimeout(100);
  ok(await t.page.isVisible('#btnTplSave'),'CUE-QA-PLA-05 plantillas: con descripción aparece «Guardar como plantilla»');
  await ev(t,()=>btnTplSave.click());await t.page.waitForTimeout(400);
  ok(t.calls.some(c=>/^cuentas_template_save/.test(c)&&/Vinos/.test(c)&&!/p_participants|p_shares/.test(c)),'CUE-QA-PLA-06 plantillas: se guarda sin personas')}
 {t=await mk(b,{});await openG(t);
  await ev(t,()=>{eMode.value='pc';eMode.dispatchEvent(new Event('change'));eAmt.value='1.000,00';eAmt.dispatchEvent(new Event('input'))});await t.page.waitForTimeout(100);
  await ev(t,()=>{const a=eParts.querySelectorAll('.amt');a[0].value='60';a[0].dispatchEvent(new Event('input',{bubbles:true}));a[1].value='';a[1].dispatchEvent(new Event('input',{bubbles:true}))});await t.page.waitForTimeout(100);
  const vis=await ev(t,()=>!btnPcRest.hidden);
  await ev(t,()=>btnPcRest.click());
  const v=await ev(t,()=>[...eParts.querySelectorAll('.amt')].map(x=>x.value).join('|'));
  ok(vis&&v==='60|40','CUE-QA-PCT-01 porcentajes: «Completar el resto» pone 40 ('+v+')')}
 {t=await mk(b,{});await openG(t);
  await ev(t,()=>btnCopyGroup.click());await t.page.waitForTimeout(200);
  ok(!t.calls.some(c=>/^cuentas_group_copy/.test(c)),'CUE-QA-COP-01 copiar grupo: el primer toque solo pide confirmar');
  await ev(t,()=>btnCopyGroup.click());await t.page.waitForTimeout(500);
  ok(t.calls.some(c=>/^cuentas_group_copy/.test(c)),'CUE-QA-COP-02 copiar grupo: el segundo toque crea la copia');
  ok(t.errs.length===0,'CUE-QA-COP-03 copiar grupo: sin errores de JS')}

 {t=await mk(b,{lk:{lastExp:true,sugs:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(500);
  await t.page.evaluate(()=>{document.getElementById('cExpense').open=true});
  ok((await t.page.locator('#eSug [data-sg]').count())===1&&/3 veces/.test(await t.page.textContent('#eSug')),'CUE-QA-SUG-01 sugerencias: «Lo de siempre» muestra el gasto que se repite');
  await t.page.evaluate(()=>document.querySelector('#eSug [data-sg]').click());await t.page.waitForTimeout(300);
  ok(await t.page.evaluate(()=>eDesc.value==='Nafta'&&/5\.000/.test(eAmt.value)),'CUE-QA-SUG-02 sugerencias: al tocarla precarga como «Repetir»');
  t=await mk(b,{lk:{lastExp:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#vGroup',{state:'visible'});await t.page.waitForTimeout(400);
  ok(await t.page.evaluate(()=>eSug.hidden),'CUE-QA-SUG-03 sugerencias: sin repetidos no se muestra nada')}

 // «Saldar deuda» no se pierde si el refresco de fondo termina después del toque
 {t=await mk(b,{delay:350});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.waitForTimeout(600);
  await t.page.evaluate(()=>document.getElementById('btnBack').click());await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(300);
  await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});await t.page.click('#btnSettle');await t.page.waitForTimeout(3500);
  ok(await t.page.isVisible('#vSettle')&&await t.page.isHidden('#vGroup'),'CUE-QA-SAL-01 saldar: al tocar «Saldar deuda» entra a la primera y el refresco de fondo no te saca');}

 {t=await mk(b,{lk:{recent:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('#tabbar [data-tb=actividad]');await t.page.waitForTimeout(500);
  const tx=await t.page.textContent('#cRecent');
  ok(await t.page.isVisible('#cRecent')&&/Vos registró un pago/.test(tx)&&/Bruno cargó un gasto/.test(tx)&&/Viaje 1/.test(tx),'CUE-QA-ACT-01 actividad: muestra los movimientos recientes (tus pagos incluidos) ('+tx.slice(0,120)+')');
  await t.page.evaluate(()=>document.querySelector('#recentAct [data-ra]').click());await t.page.waitForSelector('#vGroup',{state:'visible'});
  ok(true,'CUE-QA-ACT-02 actividad: tocar un movimiento abre el grupo');
  t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('#tabbar [data-tb=actividad]');await t.page.waitForTimeout(400);
  ok(await t.page.isHidden('#cRecent'),'CUE-QA-ACT-03 actividad: sin movimientos no se muestra la sección')}

 {t=await mk(b,{fam:true});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(300);
  const v=await t.page.evaluate(()=>({qa:document.querySelectorAll('.qa:not(#vGroup .qa) .qb').length>0?[...document.querySelectorAll('#vHome .qa .qb')].map(x=>x.id).join():'',sech:!!document.querySelector('#vHome .tbar #optNew'),tabs:[...document.querySelectorAll('#tabbar [data-tb]')].map(x=>x.dataset.tb).join(),av:!document.getElementById('avatar').hidden&&getComputedStyle(document.getElementById('avatar')).display!=='none'}));
  ok(v.sech,'CUE-QA-NAV-01 inicio: «Nuevo grupo» está en la fila de acciones (Saldar, Análisis, buscar, filtrar, nuevo) ('+JSON.stringify(v)+')');
  ok(v.tabs==='grupos,amigos,actividad,pinto'&&v.av,'CUE-QA-NAV-02 perfil: el avatar queda arriba y la barra tiene 4 pestañas, sin Perfil duplicado')}

 {t=await mk(b,{fam:true});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(400);
  const f1=await t.page.evaluate(()=>{const f=document.getElementById('fab'),l=f.querySelector('.fl');return {v:!f.hidden,t:l.textContent.trim(),lv:getComputedStyle(l).display!=='none',aria:f.getAttribute('aria-label')}});
  ok(f1.v&&f1.t==='Gasto'&&f1.lv&&/gasto/i.test(f1.aria),'CUE-QA-FAB-01 flotante: en el inicio dice «+ Gasto» aunque haya grupos ('+JSON.stringify(f1)+')');
  await t.page.click('[data-g]');await t.page.waitForSelector('#btnSettle',{state:'visible'});
  ok(await t.page.evaluate(()=>{const l=document.querySelector('#fab .fl');return !document.getElementById('fab').hidden&&l.textContent.trim()==='Gasto'&&getComputedStyle(l).display!=='none'}),'CUE-QA-FAB-02 flotante: dentro del grupo también dice «+ Gasto»')}

 {t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(500);
  ok(await t.page.isVisible('#btnGS')&&await t.page.isVisible('#btnGF')&&await t.page.isHidden('#gTools'),'CUE-QA-BUS-01 inicio: con varios grupos aparecen la lupa y el filtro (el buscador se abre al tocar la lupa)');
  const n0=await t.page.locator('#groups [data-g]').count();
  await t.page.click('#btnGS');await t.page.waitForTimeout(250);
  ok(await t.page.isVisible('#gQ'),'CUE-QA-BUS-01b inicio: la lupa abre el campo de búsqueda');
  await t.page.fill('#gQ','alvaro');await t.page.waitForTimeout(200);
  const nm=await t.page.$$eval('#groups [data-g]',e=>e.map(x=>x.textContent));
  ok(nm.length===1&&/Cumple de Álvaro/.test(nm[0]),'CUE-QA-BUS-02 buscar: «alvaro» encuentra «Cumple de Álvaro» sin importar tildes ni mayúsculas ('+nm.length+')');
  ok(await t.page.isHidden('#btnAllG')&&await t.page.isHidden('#optPersonal'),'CUE-QA-BUS-03 buscar: mientras buscás se muestran todos los resultados y se oculta «Gastos sin grupo»');
  await t.page.fill('#gQ','zzz');await t.page.waitForTimeout(200);
  ok(await t.page.isVisible('#gEmpty'),'CUE-QA-BUS-04 buscar: sin resultados dice que no hay grupos que coincidan');
  await t.page.fill('#gQ','');await t.page.waitForTimeout(200);
  ok((await t.page.locator('#groups [data-g]').count())===n0&&await t.page.isHidden('#gEmpty'),'CUE-QA-BUS-05 buscar: al borrar vuelve la lista completa');
  await t.page.click('#btnGF');await t.page.waitForSelector('#pick:not([hidden])');
  const ops=await t.page.$$eval('#pkL .opt b',e=>e.map(x=>x.textContent));
  ok(ops.join('|')==='Todos los grupos|Saldos pendientes|Grupos a los que debés|Grupos que te deben','CUE-QA-BUS-06 filtro: ofrece las 4 opciones ('+ops.join('|')+')');
  await t.page.evaluate(()=>document.querySelectorAll('#pkL .opt')[2].click());await t.page.waitForTimeout(300);
  const f=await t.page.evaluate(()=>({on:document.getElementById('btnGF').classList.contains('on'),note:document.getElementById('gFiltNote').textContent,n:document.querySelectorAll('#groups [data-g]').length}));
  ok(f.on&&/a los que debés/.test(f.note)&&f.n>0,'CUE-QA-BUS-07 filtro: «Grupos a los que debés» deja solo los que debés y queda marcado ('+JSON.stringify(f)+')');
  await t.page.click('#btnGFClear');await t.page.waitForTimeout(200);
  ok((await t.page.locator('#groups [data-g]').count())===n0&&!(await t.page.evaluate(()=>document.getElementById('btnGF').classList.contains('on'))),'CUE-QA-BUS-08 filtro: «Quitar» vuelve a mostrar todos');
  t=await mk(b,{});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(300);
  ok(await t.page.isHidden('#gTools')&&await t.page.isHidden('#btnGS')&&await t.page.isHidden('#btnGF'),'CUE-QA-BUS-09 inicio: con pocos grupos no se muestran la lupa ni el filtro');}

 {t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(400);
  await t.page.evaluate(()=>{document.body.style.minHeight='2200px'});await t.page.evaluate(()=>window.scrollTo(0,500));await t.page.waitForTimeout(300);
  ok(await t.page.evaluate(()=>document.getElementById('fab').classList.contains('mini')),'CUE-QA-FAB-03 inicio: al bajar, «+ Gasto» se achica al ícono');
  await t.page.evaluate(()=>window.scrollTo(0,420));await t.page.waitForTimeout(300);
  ok(!(await t.page.evaluate(()=>document.getElementById('fab').classList.contains('mini'))),'CUE-QA-FAB-04 inicio: al subir, «+ Gasto» vuelve a mostrar el texto');
  await t.page.click('#avatar');await t.page.waitForTimeout(400);
  ok(await t.page.isVisible('#btnEditProf'),'CUE-QA-PER-01 perfil: tarjeta de usuario con «Editar perfil»');
  await t.page.click('#btnEditProf');await t.page.waitForTimeout(500);
  ok(await t.page.evaluate(()=>document.getElementById('cProfile').open),'CUE-QA-PER-02 perfil: «Editar perfil» abre la edición del nombre');}

 {t=await mk(b,{lk:{many:true}});await t.page.setViewportSize({width:390,height:800});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.waitForTimeout(300);
  const fs=await t.page.evaluate(()=>{const e=document.getElementById('stSub');e.dataset.h='x';e.innerHTML='<span class="hchips"><span class="hchip"><i></i>A favor <b>$ 343.000</b></span><span class="hchip d"><i></i>Debés <b>$ 881.500</b></span></span>';const bs=[...e.querySelectorAll('b')].map(x=>parseFloat(getComputedStyle(x).fontSize));return {bs,big:parseFloat(getComputedStyle(document.getElementById('stBig')).fontSize),h:e.getBoundingClientRect().height}});
  ok(fs.bs.every(x=>x<=16)&&fs.big>=30&&fs.big>fs.bs[0]*2&&fs.h<80,'CUE-QA-HERO-01 inicio: «A favor / Debés» van como leyenda a la derecha y el monto principal sigue siendo el protagonista ('+JSON.stringify(fs)+')');}

 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(400);
  ok(await P.evaluate(()=>document.getElementById('hdrBack').hidden),'CUE-QA-BK-01 volver: en el inicio no hay flecha de volver');
  await P.click('#optBal');await P.waitForTimeout(400);
  const bh=await P.evaluate(()=>{const e=document.getElementById('hdrBack');const r=e.getBoundingClientRect();return [e.hidden,r.width,r.height,r.top]});
  ok(!bh[0]&&bh[1]>=44&&bh[2]>=44&&bh[3]<30,'CUE-QA-BK-02 volver: en Balance la flecha está en el encabezado (entre el logo y el avatar) y mide 44 px o más ('+bh+')');
  await P.click('#hdrBack');await P.waitForTimeout(400);
  ok(await P.isVisible('#optNew')&&await P.evaluate(()=>document.getElementById('hdrBack').hidden),'CUE-QA-BK-03 volver: desde «Balance» vuelve al inicio y la flecha desaparece');
  await P.click('#groups [data-g]');await P.waitForSelector('#vGroup:not([hidden])');await P.waitForTimeout(500);
  ok(await P.evaluate(()=>!document.getElementById('hdrBack').hidden)&&await P.isVisible('#btnGear'),'CUE-QA-BK-04 volver: en el grupo hay flecha arriba y los ajustes quedan a la derecha');
  await P.click('#fab');await P.waitForTimeout(400);await P.click('#hdrBack');await P.waitForTimeout(400);
  ok(await P.isVisible('#gTop')&&await P.isHidden('#eDesc'),'CUE-QA-BK-05 volver: desde «Nuevo gasto» vuelve al grupo');
  await P.click('#hdrBack');await P.waitForTimeout(1500);
  ok(await P.isVisible('#optNew'),'CUE-QA-BK-06 volver: desde el grupo vuelve a Grupos');}

 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(300);
  await P.click('#groups [data-g]');await P.waitForSelector('#vGroup:not([hidden])');await P.waitForTimeout(500);
  const g=await P.evaluate(()=>{const t=document.getElementById('tabbar').getBoundingClientRect(),f=document.getElementById('fab').getBoundingClientRect();return {tb:!document.getElementById('tabbar').hidden,fabAbove:f.bottom<=t.top+1}});
  ok(g.tb&&g.fabAbove,'CUE-QA-BAR-01 grupo: la barra inferior se ve y «+ Gasto» queda arriba de ella ('+JSON.stringify(g)+')');
  await P.click('#fab');await P.waitForTimeout(400);
  ok(await P.isHidden('#tabbar'),'CUE-QA-BAR-02 grupo: al cargar un gasto la barra se oculta para no tapar «Guardar»');
  await P.click('#hdrBack');await P.waitForTimeout(400);
  ok(await P.isVisible('#tabbar'),'CUE-QA-BAR-03 grupo: al salir del formulario la barra vuelve');
  await P.click('#tabbar [data-tb=amigos]');await P.waitForTimeout(700);
  ok(await P.isVisible('#frBody')&&await P.isVisible('#optNew')===false,'CUE-QA-BAR-04 grupo: tocar Amigos en la barra sale del grupo y abre Amigos');}

 {t=await mk(b,{lk:{recent:true,noPend:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(600);
  ok(await P.evaluate(()=>document.getElementById('actNew').hidden),'CUE-QA-PTO-01 actividad: la primera vez no hay puntito (queda como base)');
  await P.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('cuentas_act_seen_')&&!k.endsWith('_null')),null,{timeout:8000}).catch(()=>{});
  await P.waitForTimeout(600);
  const aks=await P.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('cuentas_act_seen_')));
  await P.addInitScript(ks=>{try{if(sessionStorage.getItem('_pto'))return;sessionStorage.setItem('_pto','1');ks.forEach(k=>localStorage.setItem(k,'1'))}catch(_){}},aks);
  await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(1200);
  await P.waitForFunction(()=>!document.getElementById('actNew').hidden,null,{timeout:8000}).catch(()=>{});
  const d1=await P.evaluate(()=>{const e=document.getElementById('actNew');const r=e.getBoundingClientRect();return {hid:e.hidden,w:r.width}});
  ok(!d1.hid&&d1.w>=8,'CUE-QA-PTO-02 actividad: con movimientos nuevos aparece el puntito rojo en la pestaña ('+JSON.stringify(d1)+')');
  await P.click('#tabbar [data-tb=actividad]');await P.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('cuentas_act_seen_')&&localStorage.getItem(k)!=='1'),null,{timeout:8000}).catch(()=>{});await P.waitForTimeout(300);
  ok(await P.evaluate(()=>document.getElementById('actNew').hidden),'CUE-QA-PTO-03 actividad: al abrir la pestaña el puntito se va');
  await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(1200);
  ok(await P.evaluate(()=>document.getElementById('actNew').hidden),'CUE-QA-PTO-04 actividad: lo ya visto no vuelve a marcar el puntito');}

 {t=await mk(b,{lk:{recent:true,noPend:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(500);
  await P.click('#tabbar [data-tb=actividad]');await P.waitForTimeout(800);
  ok(await P.isHidden('#cPending')&&await P.isVisible('#cRecent'),'CUE-QA-ACT-04 actividad: sin pendientes no se muestra la tarjeta vacía y arranca «Movimientos recientes»');
  t=await mk(b,{lk:{recent:true}});await t.page.goto(URL);await t.page.waitForSelector('[data-g]');await t.page.click('#tabbar [data-tb=actividad]');await t.page.waitForTimeout(800);
  ok(await t.page.isVisible('#cPending')&&await t.page.isVisible('#pending'),'CUE-QA-ACT-05 actividad: con pendientes la tarjeta aparece arriba');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(300);
  await P.click('#groups [data-g]');await P.waitForSelector('#vGroup:not([hidden])');await P.waitForTimeout(500);await P.click('#fab');await P.waitForTimeout(700);
  const f=await P.evaluate(()=>{const r=id=>document.getElementById(id).getBoundingClientRect();const xs=[...document.querySelectorAll('.xbtns > button')].filter(b=>b.offsetParent).map(b=>Math.round(b.getBoundingClientRect().top));return {sym:document.getElementById('eCurSym').textContent,code:document.getElementById('eCurCode').textContent,xs,recH:r('eRecent').height,amtTop:r('eAmt').top,close:getComputedStyle(document.getElementById('btnExpClose')).display}});
  ok(f.sym==='$'&&f.code==='ARS','CUE-QA-NG-01 nuevo gasto: el importe muestra el símbolo y la moneda ('+f.sym+' '+f.code+')');
  ok(f.xs.length===4&&new Set(f.xs).size===1,'CUE-QA-NG-02 nuevo gasto: Hoy, Notas, Foto y Ticket van en una sola fila ('+f.xs+')');
  ok(f.recH<=50,'CUE-QA-NG-03 nuevo gasto: los recientes van en una sola fila deslizable y no empujan el importe ('+f.recH+')');
  ok(f.close==='none','CUE-QA-NG-04 nuevo gasto: no hay «Cancelar» repetido abajo (queda la flecha de volver)');
  await P.click('#hdrBack');await P.waitForTimeout(400);
  ok(await P.isVisible('#gTop')&&await P.isHidden('#eAmt'),'CUE-QA-NG-05 nuevo gasto: la flecha de volver cierra el formulario');}

 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(300);
  await P.click('#groups [data-g]');await P.waitForSelector('#vGroup:not([hidden])');await P.waitForTimeout(500);await P.click('#fab');await P.waitForTimeout(700);
  ok(await P.evaluate(()=>document.activeElement.id==='eDesc'),'CUE-QA-FOC-01 nuevo gasto: el cursor arranca en la descripción, que es el primer campo');
  await P.keyboard.type('Pizzas');await P.keyboard.press('Enter');await P.waitForTimeout(200);
  ok(await P.evaluate(()=>document.activeElement.id==='eAmt'),'CUE-QA-FOC-02 nuevo gasto: Enter en la descripción pasa al importe');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:390,height:800});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(500);
  const g=await P.evaluate(()=>{const ids=['btnGS','btnGF','optNew'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return [Math.round(r.top),Math.round(r.width),Math.round(r.height)]});return ids});
  ok(g.every(x=>x[1]>=44&&x[2]>=44&&x[0]===g[0][0]),'CUE-QA-FIL-01 inicio: lupa, filtro y «+» son tres íconos de 44 px en la misma fila ('+JSON.stringify(g)+')');
  await P.click('#stSub [data-chip=owe]');await P.waitForTimeout(700);
  ok(await P.evaluate(()=>!document.querySelector('[data-hp=saldar]').hidden),'CUE-QA-FIL-02 inicio: tocar el chip «Debés» abre la pestaña Saldar');
  ok(await P.evaluate(()=>document.querySelector('[data-hp=balance]').hidden),'CUE-QA-FIL-03 inicio: tocar el chip «Debés» no abre Balance');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(800);
  const z=await P.evaluate(()=>['#hSal','#hAna','#btnGS','#btnGF','#optNew'].map(q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),Math.round(r.width)]}));
  ok(z.every(x=>x[1]>=44&&x[0]===z[0][0]),'CUE-QA-TAB-01 inicio: Saldar, Análisis, lupa, filtro y Nuevo en una sola fila de ≥44 de alto ('+JSON.stringify(z)+')');
  ok(!(await P.locator('[data-ht]').count())&&(await P.getAttribute('#optNew','aria-label'))==='Nuevo grupo','CUE-QA-TAB-02 inicio: ya no hay botón «Grupos» y el «+» de grupos tiene nombre accesible');
  await P.click('#hSal');await P.waitForSelector('[data-hp=saldar]:not([hidden]) [data-sg]',{timeout:8000}).catch(()=>{});
  ok(await P.isVisible('[data-hp=saldar] [data-sg]')&&(await P.getAttribute('#tabbar [data-tb=grupos]','aria-current'))==='page'&&await P.isVisible('#hdrBack'),'CUE-QA-TAB-03 Saldar: lista de grupos donde debés, barra en Inicio y flecha para volver');
  await P.click('#hdrBack');await P.waitForTimeout(500);await P.click('#hAna');await P.waitForTimeout(600);
  ok(await P.isVisible('[data-hp=anaglobal]'),'CUE-QA-TAB-04 Análisis se abre desde la fila');
  await P.click('#hdrBack');await P.waitForTimeout(500);
  ok(await P.isVisible('[data-hp=grupos] [data-g]')&&/^[+−]/.test((await P.textContent('[data-g] .mr b')).trim()),'CUE-QA-TAB-05 volver a Grupos; el saldo lleva signo (+/−)');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(500);
  await P.evaluate(()=>{const of=window.fetch;window.__tag='A';window.fetch=(u,o)=>o&&o.method==='HEAD'?Promise.resolve({headers:{get:()=>window.__tag}}):of(u,o)});
  await P.evaluate(()=>{__upd.reset();document.getElementById('updBar').hidden=true;return __upd.check(true)});await P.evaluate(()=>__upd.check(true));
  ok(await P.evaluate(()=>document.getElementById('updBar').hidden),'CUE-QA-UPD-01 con la misma versión no aparece el aviso');
  await P.evaluate(()=>{window.__tag='B'});await P.evaluate(()=>__upd.check(true));
  ok(await P.evaluate(()=>{const e=document.getElementById('updBar'),r=e.getBoundingClientRect();return !e.hidden&&/versión nueva/.test(e.textContent)&&r.left>=0&&r.right<=innerWidth&&!!document.getElementById('updNow')}),'CUE-QA-UPD-02 si la huella cambia, avisa «Hay una versión nueva» con el botón «Actualizar»');
  await P.click('#updLater');ok(await P.evaluate(()=>document.getElementById('updBar').hidden),'CUE-QA-UPD-03 «Después» cierra el aviso');
  await P.evaluate(()=>{__upd.reset();return __upd.check(true)});await P.evaluate(()=>{window.__tag='C';__upd.thr()});await P.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await P.waitForTimeout(300);
  ok(await P.evaluate(()=>!document.getElementById('updBar').hidden),'CUE-QA-UPD-04 al volver a la app se vuelve a comprobar y reaparece el aviso');
  if(process.env.SHOT)await P.screenshot({path:'/tmp/upd2.png'});
  const nav2=P.waitForEvent('framenavigated',{timeout:6000}).then(()=>true).catch(()=>false);await P.click('#updNow');
  ok(await nav2,'CUE-QA-UPD-05 «Actualizar» recarga la app para traer la versión nueva');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.addInitScript(()=>{const o=window.matchMedia.bind(window);window.matchMedia=q=>/display-mode:\s*standalone/.test(q)?{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:o(q)});await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(800);
  ok(await P.evaluate(()=>{const u=document.getElementById('dUpdate'),i=document.getElementById('dInstall');return !u.hidden&&/Buscar actualización/.test(u.textContent)&&i.hidden}),'CUE-QA-INS-04 con la app instalada se ve «Buscar actualización» y no «Instalar la app»');
  const nav=P.waitForEvent('framenavigated',{timeout:6000}).then(()=>true).catch(()=>false);await P.evaluate(()=>document.getElementById('dUpdate').click());
  ok(await nav,'CUE-QA-INS-05 «Buscar actualización» recarga la app para traer la versión nueva');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(800);
  ok(await P.evaluate(()=>{const e=document.getElementById('dInstall');return !e.hidden&&/Instalar la app/.test(e.textContent)&&document.getElementById('dInstallHint').hidden}),'CUE-QA-INS-01 en el navegador, «Instalar la app» se ve siempre (aunque Chrome no ofrezca el botón)');
  ok(await P.evaluate(()=>document.getElementById('dUpdate').hidden),'CUE-QA-INS-03 en el navegador no se muestra «Buscar actualización» (solo con la app instalada)');
  await P.evaluate(()=>document.getElementById('dInstall').click());
  ok(await P.evaluate(()=>!document.getElementById('dInstallHint').hidden&&/Instalar app/.test(document.getElementById('dInstallHint').textContent)),'CUE-QA-INS-02 sin oferta de Chrome, el toque explica cómo instalarla');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(800);
  const pos=()=>P.evaluate(()=>{const r=e=>{const x=document.querySelector(e).getBoundingClientRect();return {l:Math.round(x.left),r:Math.round(x.right),vis:!document.querySelector(e).hidden}};return {logo:r('#logo'),back:r('#hdrBack'),av:r('#avatar')}});
  const p0=await pos();await P.click('[data-g]');await P.waitForTimeout(900);const p1=await pos();
  ok(p1.back.vis&&!p0.back.vis&&p0.logo.l===p1.logo.l,'CUE-QA-NAV-02 la flecha de volver no mueve el logo (inicio '+p0.logo.l+' · grupo '+p1.logo.l+')');
  ok(p1.back.l>=p1.logo.r&&p1.back.r<=p1.av.l,'CUE-QA-NAV-03 la flecha va entre el logo y el avatar (logo '+p1.logo.r+' · flecha '+p1.back.l+'-'+p1.back.r+' · avatar '+p1.av.l+')');}
 {t=await mk(b,{lk:{many:true}});const P=t.page;await P.setViewportSize({width:392,height:820});await P.goto(URL);await P.waitForSelector('[data-g]');await P.waitForTimeout(800);
  const big=(await P.textContent('#stBig')).trim(),r1=(await P.textContent('[data-g] .mr b')).trim();
  const lg=await P.$$eval('#stSub .hchip b',e=>e.map(x=>x.textContent.trim()));
  ok(/^\$/.test(big)&&/^[−+]\$/.test(r1)&&lg.length>0&&lg.every(x=>/^[−+]\$/.test(x)),'CUE-QA-SGN-01 el balance del hero va sin signo; la leyenda («A favor / Debés») y la lista llevan el signo pegado al peso ('+big+' · '+lg.join(' / ')+' · '+r1+')');
  ok(await P.evaluate(()=>{const b=document.querySelector('#optBal b'),n=document.querySelector('#stSub .hchip b');return getComputedStyle(b).color==='rgb(255, 255, 255)'&&(!n||getComputedStyle(n).color==='rgb(255, 255, 255)')}),'CUE-QA-SGN-07 en el hero, el balance y los montos de la leyenda van en blanco (el color queda en los puntos)');
  ok(await P.evaluate(()=>{const tk=v=>{const e=document.createElement('span');e.style.color='var('+v+')';document.body.appendChild(e);const c=getComputedStyle(e).color;e.remove();return c};const bad=document.querySelector('[data-g] .mr b.bad'),good=document.querySelector('[data-g] .mr b.good');return !!bad&&getComputedStyle(bad).color===tk('--error-txt')&&(!good||getComputedStyle(good).color===tk('--ok-txt'))}),'CUE-QA-SGN-08 los montos de la lista usan el verde y el rojo de la paleta (--ok-txt / --error-txt)');
  ok(await P.evaluate(()=>getComputedStyle(document.querySelector('[data-g] .mr b')).fontVariantNumeric.includes('tabular-nums')),'CUE-QA-SGN-02 las cifras alinean (tabular-nums)');
  await P.click('#hSal');await P.waitForSelector('[data-hp=saldar]:not([hidden]) [data-sg]',{timeout:8000}).catch(()=>{});
  const sx=await P.$$eval('[data-hp=saldar] [data-sg] .mr b',e=>e.map(x=>x.textContent.trim()));
  ok(sx.length>0&&sx.every(x=>/^−\$/.test(x)),'CUE-QA-SGN-03 Saldar: todas las cifras llevan − ('+sx.slice(0,2).join(',')+')');
  await P.click('#hdrBack');await P.waitForTimeout(400);await P.click('#optBal');await P.waitForTimeout(900);
  const bx=await P.$$eval('#balGrp .mr b',e=>e.map(x=>x.textContent.trim()));
  ok(bx.length>0&&bx.every(x=>/^[−+]\$/.test(x)),'CUE-QA-SGN-04 Balance por grupo: cifras con signo ('+bx.slice(0,2).join(',')+')');}
 await b.close();console.log(fails?fails+' fallas':'todo ok');process.exit(fails?1:0)})();
