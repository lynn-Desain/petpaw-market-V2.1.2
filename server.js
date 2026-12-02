const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const PORT = Number(process.env.PORT || 3000);
const IS_VERCEL = process.env.VERCEL === '1';
const SESSION_SECRET = process.env.SESSION_SECRET || (IS_VERCEL ? '' : 'petpaw-local-demo-secret-change-before-deploy');
const WA_LINK = 'https://wa.me/message/XWLGMJADSJGKL1';
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon', '.csv':'text/csv; charset=utf-8' };
if (!IS_VERCEL) { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.mkdirSync(BACKUP_DIR, { recursive: true }); }

const products = [
  ['P001','Makanan Kucing','Whiskas Adult Tuna','Whiskas','480 gram',30900,'Makanan kering kucing dewasa','https://bf1af2.akinoncloudcdn.com/products/2025/03/29/302520/6eef917d-2e26-492c-b69a-4f005ae6e3b0.jpg'],
  ['P002','Makanan Kucing','Me-O Wet Food','Me-O','80 gram',7900,'Makanan basah kucing','https://image.astronauts.cloud/product-images/2025/1/MeOPouchCatAdultChickenChunkInGravyMakananKucing80Gram_f475a81d-1bd3-463a-a35c-42e20797ecb6_900x900.jpg'],
  ['P003','Makanan Kucing','Royal Canin Kitten','Royal Canin','2 kg',278000,'Makanan anak kucing','https://www.notcutts.co.uk/media/catalog/product/cache/708c8744ef16531d9175d00beef86676/0/0/00150457_1.jpg'],
  ['P004','Makanan Kucing','Life Cat Dry Food','Life Cat','1 kg',29200,'Makanan kering kucing','https://down-id.img.susercontent.com/file/id-11134207-7r98p-lrmjq4oavqod03'],
  ['P005','Makanan Anjing','Pedigree Adult','Pedigree','1,3 kg',78900,'Makanan kering anjing dewasa','https://www.pedigree.co.th/cdn-cgi/image/format%3Dauto%2Cq%3D90/sites/g/files/fnmzdf8206/files/2024-04/8853301893596-product-image-1.png'],
  ['P006','Makanan Anjing','Pedigree Wet Food','Pedigree','130 gram',10900,'Makanan basah anjing','https://allmartshop.com/cdn/shop/files/PedigreeAdultPouchBeefflavorinGravy130g.jpg?v=1708069012&width=1445'],
  ['P007','Makanan Anjing','Nature Bridge Puppy','Nature Bridge','10 kg',550000,'Makanan anak anjing','https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/MTA-92925057/nature_bridge_nature_bridge_bridge_joy_puppy_10kg_-_makanan_anak_anjing_full01_qdpmvpge.jpg'],
  ['P008','Makanan Anjing','Coucou Dry Dog','Coucou','1 kg',67000,'Makanan kering anjing','https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/83/MTA-183100221/brd-86101_coucou-dog-food-1kg-makanan-kering-anjing_full02-8471ec02.webp'],
  ['P009','Minuman & Susu','Happy Cat Minkas Drink','Happy Cat','135 ml',30515,'Minuman pelengkap kucing','https://down-id.img.susercontent.com/file/sg-11134201-7rd6c-lw2j8dpixija2f'],
  ['P010','Minuman & Susu','Doggyman Japanese Milk','Doggyman','200 ml',69900,'Susu khusus anjing','https://makeshop-multi-images.akamaized.net/amigo1122/itemimages/000000006830_cClaVGd.jpg'],
  ['P011','Minuman & Susu','Papillon Goat Milk','Papillon','250 ml',26000,'Susu kambing untuk anjing','https://www.petrepublicindonesia.com/cdn/shop/products/papillon-goat-milk-peanut-butter-and-honey-250ml-frozen-food-papillon-869830_850x.jpg?v=1599816114'],
  ['P012','Minuman & Susu','Cat Milk Formula','Tidak ditentukan','500 gram',20000,'Susu formula kucing; cek kecocokan usia',''],
  ['P013','Perawatan','Pet Shampoo Aloe Vera','Tidak ditentukan','800 ml',109000,'Sampo perawatan bulu','https://res.cloudinary.com/ruparupa-com/image/upload/h_400%2Cw_400%2Cf_auto/Products/10184241_1.jpg'],
  ['P014','Perawatan','Doggyman Wet Wipes','Doggyman','110 lembar',59900,'Tisu pembersih hewan',''],
  ['P015','Perawatan','Sisir Grooming (mulai)','Umum','1 buah',20000,'Alat perawatan bulu; harga mulai','https://cdn.shopify.com/s/files/1/0691/7613/1756/files/81qBqIfbmlL._SX679.jpg?v=1752045456'],
  ['P016','Perawatan','Sisir Grooming (hingga)','Umum','1 buah',45000,'Alat perawatan bulu; harga hingga','https://cdn.shopify.com/s/files/1/0691/7613/1756/files/81qBqIfbmlL._SX679.jpg?v=1752045456'],
  ['P017','Aksesori','Litter Box Kucing (mulai)','Umum','Standar',35000,'Kotak pasir; harga mulai','https://www.petshop88.gr/image/cachewebp/catalog/OEM/anoichti-lekani-toyaleta-gatas-nala-58x42x24cm-gkri-petshop88-800x800.webp'],
  ['P018','Aksesori','Litter Box Kucing (hingga)','Umum','Standar',75000,'Kotak pasir; harga hingga','https://www.petshop88.gr/image/cachewebp/catalog/OEM/anoichti-lekani-toyaleta-gatas-nala-58x42x24cm-gkri-petshop88-800x800.webp'],
  ['P019','Aksesori','Kalung Kucing','Umum','Adjustable',10000,'Kalung kucing','https://www.peekapaw.com.au/cdn/shop/products/5_dbb43c4c-84cd-4e9e-881e-1ec99595319a.png?v=1674807393&width=1366'],
  ['P020','Aksesori','Kalung Anjing','Umum','Berbagai ukuran',40000,'Kalung anjing','https://http2.mlstatic.com/D_NQ_NP_972143-MLA80568626428_112024-O.webp'],
  ['P021','Aksesori','Botol Minum Hewan','Umum','4 in 1',74950,'Botol minum portabel','https://nuevacalidad.co/cdn/shop/files/4-en-1-botella-de-agua-para-perro-dispensador-de-agua-port-til-alimentador-de-comida_800x.webp?v=1725587931'],
  ['P022','Aksesori','Garukan Kucing','Umum','Standar',37000,'Alat garuk kucing','https://cdn.shopify.com/s/files/1/0573/4848/9309/files/100000009964-lexi-me-scratch-post-1.jpg?v=1731544315'],
  ['P023','Aksesori','Mainan Bola Anjing','Umum','Standar',45000,'Mainan anjing','https://www.discountpetcare.com.au/images/ProductImagesNew/KONG-Ball-Small_11302023_042849.jpg']
].map(([id,category,name,brand,variant,price,description,image])=>({id,category,name,brand,variant,price,description,image,stock:12,active:true}));

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, expected] = stored.split(':');
  const actual = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}
function seedDb() {
  const adminId = 'U-ADMIN';
  return {
    users: [{ id: adminId, name: 'Admin Petpaw', email: String(process.env.ADMIN_EMAIL || 'admin@petpaw.id').trim().toLowerCase(), role: 'admin', password: hashPassword(process.env.ADMIN_PASSWORD || 'PetpawAdmin#2026'), createdAt: new Date().toISOString() }],
    products,
    services: [
      { id:'S001', name:'Grooming Basic', category:'Grooming', duration:60, price:75000, description:'Mandi, pengeringan, dan pembersihan ringan.' },
      { id:'S002', name:'Grooming Premium', category:'Grooming', duration:100, price:125000, description:'Mandi, blow dry, potong kuku, dan perawatan bulu.' },
      { id:'S003', name:'Grooming + Haircut', category:'Grooming', duration:150, price:175000, description:'Perawatan lengkap dengan potong bulu sesuai konsultasi.' },
      { id:'S004', name:'Penitipan Harian', category:'Penitipan', duration:1440, price:100000, description:'Penitipan aman per 24 jam, termasuk pemantauan rutin.' },
      { id:'S005', name:'Penitipan Menginap', category:'Penitipan', duration:1440, price:150000, description:'Penitipan semalam dengan pembaruan kondisi hewan.' }
    ],
    providers: [
      { id:'PR001', name:'Contoh Groomer 01', role:'Groomer Senior', phone:'', specialty:'Grooming kucing dan anjing', rating:4.9, reviews:28, ratingBase:4.9, reviewsBase:28, status:'Aktif' },
      { id:'PR002', name:'Contoh Pet Care 02', role:'Pet Care', phone:'', specialty:'Penitipan dan perawatan harian', rating:4.8, reviews:19, ratingBase:4.8, reviewsBase:19, status:'Aktif' }
    ],
    bookings: [], orders: [], transactions: [], inventory: [], reviews: [
      { id:'RV001', name:'Nadia', rating:5, text:'Proses booking mudah dan hasil grooming rapi.', service:'Grooming Premium', createdAt:new Date().toISOString() },
      { id:'RV002', name:'Fajar', rating:5, text:'Admin responsif, hewan dirawat dengan baik.', service:'Penitipan Harian', createdAt:new Date().toISOString() },
      { id:'RV003', name:'Dina', rating:4, text:'Tempat bersih dan staf ramah.', service:'Grooming Basic', createdAt:new Date().toISOString() }
    ],
    partnerships: [ { name:'Komunitas Pecinta Kucing Samarinda', type:'Komunitas' }, { name:'Mitra Dokter Hewan', type:'Mitra layanan' }, { name:'Rescue & Adopsi Satwa', type:'Komunitas sosial' } ],
    settings: { storeName:'Petpaw', storeAddress:'Samarinda, Kalimantan Timur, Indonesia', whatsappLink:WA_LINK, promo:{ title:'Welcome Pet Parents', description:'Diskon Rp10.000 untuk pelanggan baru (contoh promo)', discount:10000, active:false }, currency:'IDR' },
    messages: [], notifications: [], backups: [], pushSubscriptions: [], notificationPreferences: {}
  };
}
let db = null;
let dbDirty = false;

function saveDb() {
  if (!db) return;
  if (IS_VERCEL) { dbDirty = true; return; }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function normalizeDatabase(value) {
  const defaults = seedDb();
  const state = value && typeof value === 'object' ? value : defaults;
  for (const key of Object.keys(defaults)) {
    if (Array.isArray(defaults[key]) && !Array.isArray(state[key])) state[key] = defaults[key];
    else if (defaults[key] && typeof defaults[key] === 'object' && !Array.isArray(defaults[key]) && (!state[key] || typeof state[key] !== 'object')) state[key] = defaults[key];
  }
  return state;
}

async function loadDb() {
  if (!IS_VERCEL) {
    try { db = normalizeDatabase(JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); }
    catch { db = seedDb(); saveDb(); }
    return;
  }
  const supabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) throw new Error('Database produksi belum diatur. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di Vercel.');
  const response = await fetch(`${supabaseUrl}/rest/v1/petpaw_state?id=eq.1&select=state`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }
  });
  if (!response.ok) throw new Error(`Supabase gagal membaca database (${response.status}). Periksa tabel petpaw_state dan API key.`);
  const rows = await response.json();
  if (rows.length && rows[0].state) {
    db = normalizeDatabase(rows[0].state);
    dbDirty = false;
    return;
  }
  if (!process.env.ADMIN_PASSWORD || String(process.env.ADMIN_PASSWORD).length < 12) {
    throw new Error('Database Petpaw masih kosong. Atur ADMIN_PASSWORD minimal 12 karakter dan ADMIN_EMAIL di Vercel untuk membuat akun admin pertama.');
  }
  db = seedDb();
  dbDirty = true;
  await persistDb();
}

async function persistDb() {
  if (!dbDirty || !db) return;
  if (!IS_VERCEL) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); dbDirty = false; return; }
  const supabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const response = await fetch(`${supabaseUrl}/rest/v1/petpaw_state?on_conflict=id`, {
    method: 'POST',
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: 1, state: db, updated_at: new Date().toISOString() })
  });
  if (!response.ok) throw new Error(`Supabase gagal menyimpan database (${response.status}).`);
  dbDirty = false;
}

function makeId(prefix) { return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }
function parseCookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').map(v=>v.trim()).filter(Boolean).map(v=>{const i=v.indexOf('=');return [v.slice(0,i),decodeURIComponent(v.slice(i+1))]})); }
function createSessionToken(user, maxAge=604800) {
  const payload = Buffer.from(JSON.stringify({ sub: user.id, exp: Date.now() + maxAge * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}
function sessionCookie(token,maxAge=604800) { return `petpaw_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${process.env.NODE_ENV==='production'||IS_VERCEL?'; Secure':''}`; }
function getUser(req) {
  const token = parseCookies(req).petpaw_session;
  if (!token || !SESSION_SECRET) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!session.sub || Number(session.exp) < Date.now()) return null;
    return db?.users?.find(user => user.id === session.sub) || null;
  } catch { return null; }
}
async function send(res,status,data,headers={}) {
  let finalStatus = status, finalData = data;
  try { if (dbDirty) await persistDb(); }
  catch (error) {
    console.error('Database persistence error:', error.message);
    finalStatus = 503;
    finalData = { error: 'Data belum berhasil disimpan. Silakan coba kembali.', detail: process.env.NODE_ENV === 'development' ? error.message : undefined };
    headers = {};
  }
  if (res.writableEnded) return;
  res.writeHead(finalStatus,{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...headers });
  res.end(JSON.stringify(finalData));
}
function requireUser(req,res,role) { const user=getUser(req); if(!user){send(res,401,{error:'Silakan masuk terlebih dahulu.'});return null;} if(role && user.role!==role){send(res,403,{error:'Akses tidak diizinkan.'});return null;} return user; }
function bodyJson(req, max=3*1024*1024) {
  // Vercel Node Functions expose a lazily parsed `req.body`; local Node HTTP exposes a stream.
  try {
    const parsed = req.body;
    if (parsed !== undefined && parsed !== null) {
      if (Buffer.isBuffer(parsed)) {
        if (parsed.length > max) return Promise.reject(new Error('Payload terlalu besar'));
        return Promise.resolve(parsed.length ? JSON.parse(parsed.toString('utf8')) : {});
      }
      if (typeof parsed === 'string') {
        if (Buffer.byteLength(parsed) > max) return Promise.reject(new Error('Payload terlalu besar'));
        return Promise.resolve(parsed ? JSON.parse(parsed) : {});
      }
      if (typeof parsed === 'object') return Promise.resolve(parsed);
    }
  } catch { return Promise.reject(new Error('Format JSON tidak valid')); }
  return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>max){reject(new Error('Payload terlalu besar'));req.destroy();}});req.on('end',()=>{try{resolve(raw?JSON.parse(raw):{});}catch{reject(new Error('Format JSON tidak valid'));}});req.on('error',reject);});
}
function userSafe(user) { return user ? {id:user.id,name:user.name,email:user.email,role:user.role} : null; }
function publicState(user) {
  return { user:userSafe(user), products:db.products.filter(p=>p.active!==false), services:db.services, providers:db.providers.filter(p=>p.status!=='Nonaktif'), reviews:db.reviews, partnerships:db.partnerships, settings:db.settings,
    bookings: user ? db.bookings.filter(b=>user.role==='admin'||b.userId===user.id) : [],
    orders: user ? db.orders.filter(o=>user.role==='admin'||o.userId===user.id) : [],
    transactions: user?.role==='admin' ? db.transactions : [], inventory: user?.role==='admin' ? db.inventory : [],
    notifications: user ? db.notifications.filter(n=>user.role==='admin'||n.userId===user.id).slice(-60) : [], pushPublicKey: process.env.VAPID_PUBLIC_KEY || '', notificationPreferences: user ? (db.notificationPreferences?.[user.id] || {booking:true,order:true,reminder:true,chat:true}) : {},
    providersAdmin: user?.role==='admin' ? db.providers : undefined, chatThreads: user?.role==='admin' ? [...new Set(db.messages.map(m=>m.thread).filter(t=>/^pet-[A-Za-z0-9-]+$/.test(t)))] : undefined,
    stats: user?.role==='admin' ? { users:db.users.filter(u=>u.role==='customer').length, bookings:db.bookings.length, orders:db.orders.length, revenue:db.transactions.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount||0),0), expense:db.transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount||0),0), pending:db.bookings.filter(b=>b.status==='Menunggu verifikasi').length } : undefined
  };
}
async function sendPush(userId,title,message,category='info') {
  if(!process.env.VAPID_PUBLIC_KEY||!process.env.VAPID_PRIVATE_KEY)return;
  const prefs=db.notificationPreferences?.[userId]||{};if(prefs[category]===false)return;const subs=(db.pushSubscriptions||[]).filter(s=>s.userId===userId);
  if(!subs.length)return;
  try { const webpushModule=await import('web-push');const webpush=webpushModule.default||webpushModule; webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:admin@petpaw.id',process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY); await Promise.all(subs.map(async s=>{try{await webpush.sendNotification(s.subscription,JSON.stringify({title,body:message,url:'/'}));}catch(e){if(e.statusCode===404||e.statusCode===410)db.pushSubscriptions=db.pushSubscriptions.filter(x=>x.id!==s.id);}})); } catch(e) { console.error('Web push unavailable:',e.message); }
}
function addNotification(userId,title,message,type='info') { db.notifications.push({id:makeId('NT'),userId,title,message,type,createdAt:new Date().toISOString(),read:false}); if(userId&&userId!=='ADMIN')sendPush(userId,title,message,type).catch(()=>{}); }
async function uploadBackupToCloud(source,name) {
  const bucket=process.env.CLOUD_BACKUP_BUCKET, region=process.env.CLOUD_BACKUP_REGION, access=process.env.CLOUD_BACKUP_ACCESS_KEY, secret=process.env.CLOUD_BACKUP_SECRET_KEY;
  if(!bucket||!region||!access||!secret)return false;
  try {
    const {S3Client,PutObjectCommand}=await import('@aws-sdk/client-s3');
    const client=new S3Client({region,endpoint:process.env.CLOUD_BACKUP_ENDPOINT||undefined,forcePathStyle:!!process.env.CLOUD_BACKUP_ENDPOINT,credentials:{accessKeyId:access,secretAccessKey:secret}});
    const Body = IS_VERCEL ? Buffer.from(String(source)) : fs.createReadStream(source);
    await client.send(new PutObjectCommand({Bucket:bucket,Key:`petpaw/backups/${name}`,Body,ContentType:'application/json',ServerSideEncryption:'AES256'}));
    return true;
  } catch(e) { console.error('Cloud backup failed:',e.message);return false; }
}
async function storeBackupInSupabase(name, payload) {
  const supabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return false;
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/petpaw_backups?on_conflict=name`, {
      method: 'POST',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ name, state: JSON.parse(payload), created_at: new Date().toISOString() })
    });
    return response.ok;
  } catch (error) { console.error('Supabase backup snapshot failed:', error.message); return false; }
}
async function createBackupNow() {
  const name=`petpaw-backup-${new Date().toISOString().replace(/[:.]/g,'-')}.json`;
  const payload=JSON.stringify(db,null,2);
  const file=path.join(BACKUP_DIR,name);
  if (!IS_VERCEL) fs.writeFileSync(file,payload);
  const cloud=await uploadBackupToCloud(IS_VERCEL ? payload : file,name);
  const databaseSnapshot = IS_VERCEL ? await storeBackupInSupabase(name, payload) : false;
  db.backups.push({name,createdAt:new Date().toISOString(),type:IS_VERCEL?(cloud?'s3-cloud-backup':databaseSnapshot?'supabase-snapshot':'database-only'):'local+cloud-optional'});
  if (db.backups.length > 90) db.backups = db.backups.slice(-90);
  saveDb();
  return {name,cloud:cloud||databaseSnapshot,location:cloud?'S3':databaseSnapshot?'Supabase':'local'};
}
async function ensureDailyBackup() {
  const last=(db.backups||[]).slice().sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)))[0];
  if(last && Date.now()-Date.parse(last.createdAt)<24*60*60*1000)return null;
  const result=await createBackupNow();console.log(`Automatic backup created: ${result.name} (cloud: ${result.cloud})`);return result;
}

function checkAppointmentReminders() {
  const now=Date.now(); let changed=false;
  for (const booking of db.bookings) {
    if (!['Disetujui','Dalam perawatan'].includes(booking.status)) continue;
    const scheduled=Date.parse(`${booking.date}T${booking.time}:00+08:00`);
    if (!Number.isFinite(scheduled) || scheduled<=now) continue;
    const hours=(scheduled-now)/3600000;
    if (hours<=24 && !booking.reminder24Sent && hours>2) {
      booking.reminder24Sent=true; addNotification(booking.userId,'Pengingat janji temu',`Besok / dalam 24 jam: ${booking.serviceName} untuk ${booking.petName}, ${booking.date} pukul ${booking.time}.`,'reminder');
      if(booking.phone)sendWhatsAppText(booking.phone,`Pengingat Petpaw: ${booking.serviceName} untuk ${booking.petName} dijadwalkan ${booking.date} pukul ${booking.time}.` ).catch(()=>{}); changed=true;
    }
    if (hours<=2 && !booking.reminder2Sent) {
      booking.reminder2Sent=true; addNotification(booking.userId,'Pengingat jadwal 2 jam lagi',`${booking.serviceName} untuk ${booking.petName} dimulai pukul ${booking.time}.`,'reminder');
      if(booking.phone)sendWhatsAppText(booking.phone,`Pengingat Petpaw: ${booking.serviceName} untuk ${booking.petName} dimulai sekitar 2 jam lagi, pukul ${booking.time}.`).catch(()=>{}); changed=true;
    }
  }
  if(changed)saveDb();
}

async function sendWhatsAppText(to,text) {
  const token=process.env.WHATSAPP_TOKEN, phoneId=process.env.WHATSAPP_PHONE_NUMBER_ID;
  if(!token||!phoneId||!to) return {sent:false,reason:'WhatsApp Cloud API belum dikonfigurasi'};
  try {
    const version=process.env.WHATSAPP_API_VERSION||'v22.0';
    const response=await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:normalizePhone(to),type:'text',text:{body:text}})});
    const payload=await response.json(); return {sent:response.ok,payload};
  } catch(e) { return {sent:false,reason:e.message}; }
}
function csvEscape(value) { const s=String(value??''); return `"${s.replace(/"/g,'""')}"`; }
function isIsoDate(value) { const v=String(value||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [y,m,d]=v.split('-').map(Number);const check=new Date(Date.UTC(y,m-1,d));return check.getUTCFullYear()===y&&check.getUTCMonth()===m-1&&check.getUTCDate()===d; }
function localDateWita(value=new Date()) { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Makassar'}).format(value); }
function normalizePhone(value) { let digits=String(value||'').replace(/\D/g,'');if(digits.startsWith('00'))digits=digits.slice(2);if(digits.startsWith('0'))digits='62'+digits.slice(1);else if(digits.startsWith('8'))digits='62'+digits;return digits; }
function recordPaidOrder(order, source='Pembayaran pesanan') {
  if (!order || order.paymentRecorded) return false;
  const existing=db.transactions.find(t=>t.refId===order.id&&t.type==='income');
  if(existing){order.paymentRecorded=true;order.stockDeducted=true;return false;}
  if (!order.stockDeducted) {
    for (const line of order.items || []) {
      const product = db.products.find(p => p.id === line.productId);
      if (product) {
        product.stock = Number(product.stock || 0) - Number(line.qty || 0);
        db.inventory.push({id:makeId('IV'),productId:product.id,productName:product.name,type:'out',qty:Number(line.qty||0),note:`Penjualan pesanan ${order.id}`,date:new Date().toISOString()});
      }
    }
    order.stockDeducted = true;
  }
  order.paymentRecorded = true;
  order.paidAt = new Date().toISOString();
  db.transactions.push({ id:makeId('TR'), type:'income', category:'Penjualan produk', description:`${source} ${order.id}`, amount:Number(order.total||0), date:localDateWita(), refId:order.id });
  return true;
}
function recordPaidBooking(booking) {
  if (!booking || booking.paymentRecorded) return false;
  if (db.transactions.some(t=>t.refId===booking.id&&t.type==='income')) { booking.paymentRecorded=true; return false; }
  booking.paymentRecorded=true;booking.paidAt=new Date().toISOString();
  db.transactions.push({id:makeId('TR'),type:'income',category:'Pendapatan layanan',description:`Pembayaran ${booking.ticket} · ${booking.serviceName}`,amount:Number(booking.price||0),date:localDateWita(),refId:booking.id,providerId:booking.providerId||''});
  return true;
}
function validPhone(value) { const digits=normalizePhone(value); return digits.length>=10 && digits.length<=15; }


async function handleRequest(req,res){
  const parsed=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(parsed.pathname);
  if(req.method==='GET' && pathname==='/api/health') return send(res,200,{ok:true,app:'Petpaw',time:new Date().toISOString()});
  try {
    if (req.method === 'GET' && pathname === '/api/cron') {
      const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!process.env.CRON_SECRET || supplied !== process.env.CRON_SECRET) return send(res, 401, { error: 'Unauthorized' });
      checkAppointmentReminders();
      const backup = await ensureDailyBackup();
      return send(res, 200, { ok: true, reminders: 'checked', backup: backup || 'not due' });
    }
    if(pathname.startsWith('/api/')) {
      if(req.method==='GET' && pathname==='/api/state') return send(res,200,publicState(getUser(req)));
      if(req.method==='POST' && pathname==='/api/auth/register') {
        const b=await bodyJson(req); const email=String(b.email||'').trim().toLowerCase();
        if(!b.name||!email||String(b.password||'').length<8) return send(res,400,{error:'Nama, email, dan kata sandi minimal 8 karakter wajib diisi.'});
        if(db.users.some(u=>u.email===email)) return send(res,409,{error:'Email sudah terdaftar.'});
        const user={id:makeId('U'),name:String(b.name).trim(),email,role:'customer',password:hashPassword(b.password),createdAt:new Date().toISOString()}; db.users.push(user); saveDb();
        const token=createSessionToken(user); return send(res,201,{user:userSafe(user)},{'Set-Cookie':sessionCookie(token)});
      }
      if(req.method==='POST' && pathname==='/api/auth/login') {
        const b=await bodyJson(req); const email=String(b.email||'').trim().toLowerCase(); const user=db.users.find(u=>u.email===email);
        if(!user||!verifyPassword(b.password,user.password)|| (b.role && user.role!==b.role)) return send(res,401,{error:'Email atau kata sandi tidak sesuai.'});
        const token=createSessionToken(user); return send(res,200,{user:userSafe(user)},{'Set-Cookie':sessionCookie(token)});
      }
      if(req.method==='POST' && pathname==='/api/auth/logout') { return send(res,200,{ok:true},{'Set-Cookie':sessionCookie('',0)}); }
      if(req.method==='PUT' && pathname==='/api/notifications/preferences') {
        const user=requireUser(req,res);if(!user)return;const b=await bodyJson(req);if(!db.notificationPreferences)db.notificationPreferences={};db.notificationPreferences[user.id]={booking:b.booking!==false,order:b.order!==false,reminder:b.reminder!==false,chat:b.chat!==false};saveDb();return send(res,200,{preferences:db.notificationPreferences[user.id]});
      }
      if(req.method==='POST' && pathname==='/api/push/subscribe') {
        const user=requireUser(req,res);if(!user)return;const b=await bodyJson(req);if(!b.subscription||!b.subscription.endpoint)return send(res,400,{error:'Push subscription tidak valid.'});
        if(!db.pushSubscriptions)db.pushSubscriptions=[];const existing=db.pushSubscriptions.find(s=>s.userId===user.id&&s.subscription?.endpoint===b.subscription.endpoint);if(!existing)db.pushSubscriptions.push({id:makeId('PS'),userId:user.id,subscription:b.subscription,createdAt:new Date().toISOString()});saveDb();return send(res,201,{ok:true});
      }
      if(req.method==='POST' && pathname==='/api/bookings') {
        const user=requireUser(req,res,'customer'); if(!user)return;
        const b=await bodyJson(req); const service=db.services.find(s=>s.id===b.serviceId);
        if(!service)return send(res,400,{error:'Layanan tidak ditemukan.'});
        const petName=String(b.petName||'').trim(), date=String(b.date||''), time=String(b.time||''), phone=String(b.phone||'').trim();
        if(!petName||petName.length>60||!isIsoDate(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!validPhone(phone))return send(res,400,{error:'Nama hewan, tanggal, jam, dan nomor WhatsApp yang valid wajib diisi.'});
        const scheduled=new Date(`${date}T${time}:00+08:00`);
        if(scheduled.getTime()<=Date.now())return send(res,400,{error:'Jadwal harus berada di waktu mendatang.'});
        const [hour,minute]=time.split(':').map(Number); const startMinutes=hour*60+minute;
        if(startMinutes<8*60||startMinutes>=20*60)return send(res,400,{error:'Jam layanan Petpaw adalah pukul 08.00–20.00 WITA.'});
        if(b.pickup && !String(b.address||'').toLowerCase().includes('samarinda'))return send(res,400,{error:'Layanan antar jemput hanya tersedia di wilayah Samarinda. Cantumkan Samarinda pada alamat.'});
        if(b.pickup && String(b.address||'').trim().length<12)return send(res,400,{error:'Alamat penjemputan harus lengkap.'});
        if(service.category==='Grooming'){
          const endMinutes=startMinutes+Number(service.duration||60);
          if(endMinutes>20*60)return send(res,400,{error:'Durasi layanan melewati jam operasional. Silakan pilih jadwal lebih awal.'});
          const overlap=db.bookings.some(existing=>existing.date===date&&existing.category==='Grooming'&&!['Ditolak','Dibatalkan','Selesai'].includes(existing.status)&&(()=>{const [eh,em]=String(existing.time||'00:00').split(':').map(Number);const a=eh*60+em,b=a+Number(existing.duration||60);return startMinutes<b&&endMinutes>a;})());
          if(overlap)return send(res,409,{error:'Jadwal tersebut berbenturan dengan booking grooming lain. Pilih jam berbeda.'});
        }
        const ticketNumber=db.bookings.reduce((max,item)=>Math.max(max,Number(String(item.ticket||'').replace(/\D/g,''))||0),0)+1;
        const booking={id:makeId('BK'),ticket:`PP-${String(ticketNumber).padStart(4,'0')}`,userId:user.id,customerName:user.name,customerEmail:user.email,phone,petName,petType:String(b.petType||'Kucing'),petNotes:String(b.petNotes||'').slice(0,1000),serviceId:service.id,serviceName:service.name,category:service.category,date,time,duration:service.duration,price:service.price,paymentStatus:'Belum dibayar',paymentRecorded:false,pickup:!!b.pickup,address:String(b.address||'').trim(),status:'Menunggu verifikasi',createdAt:new Date().toISOString()};
        db.bookings.push(booking); addNotification(user.id,'Booking diterima',`Tiket ${booking.ticket} menunggu verifikasi admin.`,'booking'); if(b.pickup)addNotification('U-ADMIN','Permintaan antar jemput',`Booking ${booking.ticket} membutuhkan penjemputan di ${booking.address}.`,'booking'); saveDb();
        if(booking.phone)sendWhatsAppText(booking.phone,`Petpaw: Booking ${booking.ticket} diterima dan menunggu verifikasi. Layanan: ${booking.serviceName}, jadwal: ${booking.date} ${booking.time} WITA.`).catch(()=>{});
        return send(res,201,{booking});
      }
      if(req.method==='PATCH' && pathname.startsWith('/api/bookings/')) {
        const admin=requireUser(req,res,'admin'); if(!admin)return; const id=pathname.split('/').pop(); const b=await bodyJson(req); const item=db.bookings.find(x=>x.id===id); if(!item)return send(res,404,{error:'Booking tidak ditemukan.'});
        const allowed=['Menunggu verifikasi','Disetujui','Dalam perawatan','Siap diambil','Selesai','Ditolak','Dibatalkan'];
        if(b.status&&!allowed.includes(String(b.status)))return send(res,400,{error:'Status booking tidak valid.'});
        if(b.date!==undefined&&!isIsoDate(b.date))return send(res,400,{error:'Format tanggal tidak valid.'});
        if(b.time!==undefined&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.time)))return send(res,400,{error:'Format jam tidak valid.'});
        const nextDate=String(b.date||item.date),nextTime=String(b.time||item.time);const nextScheduled=new Date(`${nextDate}T${nextTime}:00+08:00`);
        if((b.date!==undefined||b.time!==undefined)&&nextScheduled.getTime()<=Date.now())return send(res,400,{error:'Jadwal baru harus berada di waktu mendatang.'});
        if((b.date!==undefined||b.time!==undefined)&&item.category==='Grooming'){
          const [h,m]=nextTime.split(':').map(Number);const start=h*60+m,end=start+Number(item.duration||60);if(start<480||end>1200)return send(res,400,{error:'Jadwal baru harus berada dalam jam operasional 08.00–20.00 WITA.'});
          const overlap=db.bookings.some(existing=>existing.id!==item.id&&existing.date===nextDate&&existing.category==='Grooming'&&!['Ditolak','Dibatalkan','Selesai'].includes(existing.status)&&(()=>{const [eh,em]=String(existing.time||'00:00').split(':').map(Number);const a=eh*60+em;return start<a+Number(existing.duration||60)&&end>a;})());if(overlap)return send(res,409,{error:'Jadwal baru berbenturan dengan booking grooming lain.'});
        }
        const paymentAllowed=['Belum dibayar','Menunggu pembayaran','Dibayar','Gagal'];if(b.paymentStatus&&!paymentAllowed.includes(String(b.paymentStatus)))return send(res,400,{error:'Status pembayaran layanan tidak valid.'});const beforePayment=item.paymentStatus||'Belum dibayar';if(beforePayment==='Dibayar'&&b.paymentStatus&&b.paymentStatus!=='Dibayar')return send(res,409,{error:'Pembayaran layanan yang sudah tercatat tidak dapat dibatalkan dari menu ini.'});
        if(b.status)item.status=String(b.status);if(b.date)item.date=nextDate;if(b.time)item.time=nextTime;if(b.paymentStatus)item.paymentStatus=String(b.paymentStatus);if(item.paymentStatus==='Dibayar'&&beforePayment!=='Dibayar')recordPaidBooking(item);item.updatedAt=new Date().toISOString();
        addNotification(item.userId,'Booking diperbarui',`Tiket ${item.ticket}: ${item.status} · Pembayaran ${item.paymentStatus||'Belum dibayar'}.`,'booking');saveDb();if(item.phone)sendWhatsAppText(item.phone,`Petpaw: Booking ${item.ticket}: ${item.status}. Pembayaran: ${item.paymentStatus||'Belum dibayar'}.`).catch(()=>{});return send(res,200,{booking:item});
      }
      if(req.method==='POST' && pathname==='/api/orders') {
        const user=requireUser(req,res,'customer'); if(!user)return;
        const b=await bodyJson(req); const items=Array.isArray(b.items)?b.items:[]; if(!items.length||items.length>50)return send(res,400,{error:'Keranjang kosong atau jumlah baris produk tidak valid.'});
        const normalized=[];let total=0;const requested=new Map();
        for(const i of items){const product=db.products.find(x=>x.id===i.productId&&x.active!==false);const qty=Number(i.qty);if(!product)return send(res,400,{error:'Salah satu produk tidak ditemukan atau sudah tidak aktif.'});if(!Number.isInteger(qty)||qty<1||qty>99)return send(res,400,{error:`Jumlah ${product.name} tidak valid.`});requested.set(product.id,(requested.get(product.id)||0)+qty);}
        for(const [productId,qty] of requested){
          const product=db.products.find(x=>x.id===productId);const reserved=db.orders.filter(o=>o.paymentStatus!=='Dibayar'&&!['Dibatalkan','Ditolak'].includes(o.status)).flatMap(o=>o.items||[]).filter(line=>line.productId===product.id).reduce((sum,line)=>sum+Number(line.qty||0),0);
          const available=Math.max(0,Number(product.stock||0)-reserved);
          if(qty>available)return send(res,409,{error:`Stok ${product.name} tersisa ${available} unit.`});
          normalized.push({productId:product.id,name:product.name,price:Number(product.price),qty});total+=Number(product.price)*qty;
        }
        const subtotal=total;const promo=db.settings.promo?.active?Math.min(subtotal,Math.max(0,Number(db.settings.promo.discount)||0)):0;total=Math.max(0,subtotal-promo);
        const delivery=!!b.delivery,address=String(b.address||'').trim();if(delivery&&!address.toLowerCase().includes('samarinda'))return send(res,400,{error:'Pengantaran hanya tersedia di Samarinda. Cantumkan Samarinda pada alamat.'});if(delivery&&address.length<12)return send(res,400,{error:'Alamat pengantaran harus lengkap.'});
        const order={id:makeId('OR'),userId:user.id,customerName:user.name,items:normalized,subtotal,discount:promo,total,status:'Menunggu konfirmasi',paymentStatus:'Belum dibayar',delivery,address,createdAt:new Date().toISOString()};
        db.orders.push(order);addNotification(user.id,'Pesanan dibuat',`Pesanan ${order.id} berhasil dibuat dan menunggu konfirmasi admin.`,'order');saveDb();return send(res,201,{order});
      }
      if(req.method==='PATCH' && pathname.startsWith('/api/orders/')) {
        const admin=requireUser(req,res,'admin');if(!admin)return;const id=pathname.split('/').pop();const b=await bodyJson(req);const order=db.orders.find(x=>x.id===id);if(!order)return send(res,404,{error:'Pesanan tidak ditemukan.'});
        const allowedOrder=['Menunggu konfirmasi','Diproses','Siap diambil','Dikirim','Selesai','Dibatalkan'];const allowedPayment=['Belum dibayar','Menunggu pembayaran','Dibayar','Gagal'];
        if(b.status&&!allowedOrder.includes(String(b.status)))return send(res,400,{error:'Status pesanan tidak valid.'});
        if(b.paymentStatus&&!allowedPayment.includes(String(b.paymentStatus)))return send(res,400,{error:'Status pembayaran tidak valid.'});
        const before=order.paymentStatus;if(before==='Dibayar'&&b.paymentStatus&&b.paymentStatus!=='Dibayar')return send(res,409,{error:'Pembayaran yang sudah tercatat tidak dapat dibatalkan dari menu ini. Proses refund dilakukan terpisah.'});
        if(b.status)order.status=String(b.status);if(b.paymentStatus)order.paymentStatus=String(b.paymentStatus);order.updatedAt=new Date().toISOString();
        if(order.paymentStatus==='Dibayar'&&before!=='Dibayar')recordPaidOrder(order,'Pembayaran manual');
        addNotification(order.userId,'Status pesanan diperbarui',`Pesanan ${order.id}: ${order.status} / ${order.paymentStatus}.`,'order');saveDb();return send(res,200,{order});
      }
      if(req.method==='PATCH' && pathname.startsWith('/api/products/')) {
        const admin=requireUser(req,res,'admin');if(!admin)return;const id=pathname.split('/').pop();const b=await bodyJson(req);const p=db.products.find(x=>x.id===id);if(!p)return send(res,404,{error:'Produk tidak ditemukan.'});
        if(b.price!==undefined&&(!Number.isSafeInteger(Number(b.price))||Number(b.price)<0))return send(res,400,{error:'Harga produk tidak valid.'});
        if(b.stock!==undefined){const stock=Number(b.stock);if(!Number.isInteger(stock)||stock<0||stock>100000)return send(res,400,{error:'Stok harus bilangan bulat 0–100.000.'});const reserved=db.orders.filter(o=>o.paymentStatus!=='Dibayar'&&!['Dibatalkan','Ditolak'].includes(o.status)).flatMap(o=>o.items||[]).filter(i=>i.productId===id).reduce((sum,i)=>sum+Number(i.qty||0),0);if(stock<reserved)return send(res,409,{error:`Stok tidak dapat diturunkan di bawah ${reserved} unit yang sudah dipesan.`});p.stock=stock;}
        if(b.image!==undefined){const image=String(b.image||'');if(image&&!/^https:\/\//i.test(image)&&!/^data:image\/(png|jpeg|webp);base64,/i.test(image))return send(res,400,{error:'Foto harus berupa URL HTTPS atau gambar PNG/JPG/WebP.'});if(image.length>2.8*1024*1024)return send(res,413,{error:'Ukuran foto terlalu besar.'});p.image=image;}
        if(b.price!==undefined)p.price=Number(b.price);if(b.active!==undefined)p.active=!!b.active;if(b.name!==undefined)p.name=String(b.name).trim().slice(0,120);if(b.category!==undefined)p.category=String(b.category).trim().slice(0,80);saveDb();return send(res,200,{product:p});
      }
      if(req.method==='PATCH' && pathname.startsWith('/api/services/')) {
        const admin=requireUser(req,res,'admin');if(!admin)return;const id=pathname.split('/').pop();const b=await bodyJson(req);const s=db.services.find(x=>x.id===id);if(!s)return send(res,404,{error:'Layanan tidak ditemukan.'});for(const k of ['name','duration','price','description'])if(b[k]!==undefined)s[k]=b[k];saveDb();return send(res,200,{service:s});
      }
      if(req.method==='POST' && pathname==='/api/inventory') {
        const admin=requireUser(req,res,'admin');if(!admin)return;const b=await bodyJson(req);const p=db.products.find(x=>x.id===b.productId);const qty=Number(b.qty);if(!p)return send(res,400,{error:'Produk tidak ditemukan.'});if(!['in','out'].includes(b.type))return send(res,400,{error:'Jenis stok tidak valid.'});if(!Number.isInteger(qty)||qty<1||qty>100000)return send(res,400,{error:'Jumlah barang harus berupa bilangan bulat positif.'});if(b.type==='out'){const reserved=db.orders.filter(o=>o.paymentStatus!=='Dibayar'&&!['Dibatalkan','Ditolak'].includes(o.status)).flatMap(o=>o.items||[]).filter(i=>i.productId===p.id).reduce((sum,i)=>sum+Number(i.qty||0),0);if(p.stock-qty<reserved)return send(res,400,{error:`Stok tersedia ${Math.max(0,p.stock-reserved)} unit; sisakan stok untuk pesanan yang belum dibayar.`});}p.stock+=b.type==='in'?qty:-qty;const row={id:makeId('IV'),productId:p.id,productName:p.name,type:b.type,qty,note:String(b.note||''),date:new Date().toISOString()};db.inventory.push(row);saveDb();return send(res,201,{movement:row,stock:p.stock});
      }
      if(req.method==='POST' && pathname==='/api/transactions') {
        const admin=requireUser(req,res,'admin');if(!admin)return;const b=await bodyJson(req);if(!['income','expense'].includes(b.type)||!Number.isSafeInteger(Number(b.amount))||Number(b.amount)<=0||!isIsoDate(b.date||localDateWita()))return send(res,400,{error:'Jenis, tanggal, dan nominal transaksi wajib valid.'});if(b.providerId&&!db.providers.some(p=>p.id===b.providerId))return send(res,400,{error:'Penyedia layanan tidak ditemukan.'});const row={id:makeId('TR'),type:b.type,category:String(b.category||'Operasional').slice(0,80),description:String(b.description||'').slice(0,300),amount:Number(b.amount),date:String(b.date||localDateWita()),refId:String(b.refId||''),providerId:String(b.providerId||'')};db.transactions.push(row);saveDb();return send(res,201,{transaction:row});
      }
      if(req.method==='PUT' && pathname==='/api/settings') {
        const admin=requireUser(req,res,'admin');if(!admin)return;const b=await bodyJson(req);for(const k of ['storeName','storeAddress','promo'])if(b[k]!==undefined)db.settings[k]=b[k];if(b.whatsappLink!==undefined){try{const u=new URL(String(b.whatsappLink));if(u.protocol!=='https:'||!/(^|\.)wa\.me$/.test(u.hostname))return send(res,400,{error:'Link WhatsApp harus menggunakan alamat HTTPS wa.me.'});db.settings.whatsappLink=u.href;}catch{return send(res,400,{error:'Link WhatsApp tidak valid.'});}}saveDb();return send(res,200,{settings:db.settings});
      }
      if(req.method==='POST' && pathname==='/api/providers') {
        const admin=requireUser(req,res,'admin');if(!admin)return;const b=await bodyJson(req);if(!String(b.name||'').trim()||!String(b.role||'').trim())return send(res,400,{error:'Nama dan peran penyedia wajib diisi.'});if(b.phone&&!validPhone(b.phone))return send(res,400,{error:'Nomor telepon penyedia tidak valid.'});const p={id:makeId('PR'),name:String(b.name).trim().slice(0,100),role:String(b.role).trim().slice(0,80),phone:String(b.phone||'').trim(),specialty:String(b.specialty||'').trim().slice(0,200),rating:0,reviews:0,ratingBase:0,reviewsBase:0,status:String(b.status||'Aktif')};db.providers.push(p);saveDb();return send(res,201,{provider:p});
      }
      if(req.method==='POST' && pathname==='/api/reviews') {
        const user=requireUser(req,res,'customer');if(!user)return;const b=await bodyJson(req);const rating=Number(b.rating);const text=String(b.text||'').trim();const service=db.services.find(s=>s.name===String(b.service||''));const provider=b.providerId?db.providers.find(p=>p.id===String(b.providerId)&&p.status!=='Nonaktif'):null;
        if(!Number.isInteger(rating)||rating<1||rating>5)return send(res,400,{error:'Peringkat harus antara 1 sampai 5.'});
        if(text.length<5||text.length>1000)return send(res,400,{error:'Ulasan harus berisi 5–1.000 karakter.'});
        if(!service)return send(res,400,{error:'Pilih layanan Petpaw yang valid.'});if(b.providerId&&!provider)return send(res,400,{error:'Penyedia layanan tidak ditemukan.'});
        const row={id:makeId('RV'),userId:user.id,name:user.name,rating,text,service:service.name,providerId:provider?.id||'',createdAt:new Date().toISOString()};db.reviews.unshift(row);
        if(provider){if(!Number.isFinite(Number(provider.reviewsBase)))provider.reviewsBase=Number(provider.reviews)||0;if(!Number.isFinite(Number(provider.ratingBase)))provider.ratingBase=Number(provider.rating)||0;const ratings=db.reviews.filter(r=>r.providerId===provider.id);const baseCount=Number(provider.reviewsBase)||0;const newCount=ratings.length;const total=baseCount+newCount;const weighted=(Number(provider.ratingBase||0)*baseCount)+ratings.reduce((sum,r)=>sum+Number(r.rating||0),0);provider.reviews=total;provider.rating=total?Number((weighted/total).toFixed(1)):0;}
        saveDb();return send(res,201,{review:row});
      }
      if(req.method==='GET' && pathname==='/api/chat') {const user=requireUser(req,res);if(!user)return;const thread=parsed.searchParams.get('thread')||'general';if(user.role!=='admin'&&thread!==`pet-${user.id}`)return send(res,403,{error:'Akses chat tidak diizinkan.'});return send(res,200,{messages:db.messages.filter(m=>m.thread===thread).slice(-200)});}
      if(req.method==='POST' && pathname==='/api/chat') {const user=requireUser(req,res);if(!user)return;const b=await bodyJson(req);if(!b.text)return send(res,400,{error:'Pesan kosong.'});const thread=String(b.thread||'');if(user.role!=='admin'&&thread!==`pet-${user.id}`)return send(res,403,{error:'Akses chat tidak diizinkan.'});if(user.role==='admin'&&!/^pet-[A-Za-z0-9-]+$/.test(thread))return send(res,400,{error:'Pilih thread pelanggan yang valid.'});const row={id:makeId('MSG'),thread,userId:user.id,name:user.name,role:user.role,text:String(b.text).slice(0,2000),createdAt:new Date().toISOString()};db.messages.push(row);if(user.role==='admin'){const customer=[...db.messages].reverse().find(m=>m.thread===thread&&m.role==='customer');if(customer)addNotification(customer.userId,'Pesan baru dari Petpaw',row.text,'chat');}else addNotification('U-ADMIN','Pesan baru dari pelanggan',`${user.name}: ${row.text}`,'chat');saveDb();return send(res,201,{message:row});}
      if(req.method==='POST' && pathname==='/api/admin/backup') {const admin=requireUser(req,res,'admin');if(!admin)return;const result=await createBackupNow();return send(res,200,{ok:true,name:result.name,cloud:result.cloud,download:`/api/admin/backup/${result.name}`});}
      if(req.method==='GET' && pathname.startsWith('/api/admin/backup/')) {const admin=requireUser(req,res,'admin');if(!admin)return;const name=path.basename(pathname.split('/').pop());if(IS_VERCEL){const base=String(process.env.SUPABASE_URL||'').replace(/\/$/,'');const key=process.env.SUPABASE_SERVICE_ROLE_KEY;const response=await fetch(`${base}/rest/v1/petpaw_backups?name=eq.${encodeURIComponent(name)}&select=state`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});if(!response.ok)return send(res,502,{error:'Tidak dapat mengambil arsip backup dari Supabase.'});const rows=await response.json();if(!rows.length)return send(res,404,{error:'Arsip backup tidak ditemukan.'});res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="${name}"`,'Cache-Control':'no-store'});return res.end(JSON.stringify(rows[0].state,null,2));}const file=path.join(BACKUP_DIR,name);if(!fs.existsSync(file))return send(res,404,{error:'File backup tidak ditemukan.'});res.writeHead(200,{'Content-Type':'application/json','Content-Disposition':`attachment; filename="${name}"`});return fs.createReadStream(file).pipe(res);}
      if(req.method==='POST' && pathname==='/api/whatsapp/send') {const user=requireUser(req,res);if(!user)return;const b=await bodyJson(req);const result=await sendWhatsAppText(b.to,b.text);return send(res,result.sent?200:503,result);}
      if(req.method==='POST' && pathname==='/api/payments/midtrans') {
        const user=requireUser(req,res,'customer');if(!user)return;const b=await bodyJson(req);const order=db.orders.find(o=>o.id===b.orderId&&o.userId===user.id);if(!order)return send(res,404,{error:'Pesanan tidak ditemukan.'});if(order.paymentStatus==='Dibayar')return send(res,409,{error:'Pesanan ini sudah dibayar.'});if(['Dibatalkan','Ditolak'].includes(order.status))return send(res,409,{error:'Pesanan yang dibatalkan tidak dapat dibayar.'});const key=process.env.MIDTRANS_SERVER_KEY;if(!key)return send(res,503,{error:'Payment gateway belum dikonfigurasi. Gunakan checkout WhatsApp / pembayaran manual pada mode demo.'});
        const host=process.env.MIDTRANS_IS_PRODUCTION==='true'?'https://app.midtrans.com':'https://app.sandbox.midtrans.com';const auth=Buffer.from(key+':').toString('base64');const response=await fetch(`${host}/snap/v1/transactions`,{method:'POST',headers:{Authorization:`Basic ${auth}`,'Content-Type':'application/json'},body:JSON.stringify({transaction_details:{order_id:order.id,gross_amount:order.total},customer_details:{first_name:user.name,email:user.email},item_details:order.items.map(i=>({id:i.productId,price:i.price,quantity:i.qty,name:i.name.slice(0,50)}))})});const payload=await response.json();if(!response.ok)return send(res,502,{error:'Midtrans menolak permintaan.',detail:payload});order.paymentToken=payload.token;order.paymentUrl=payload.redirect_url;saveDb();return send(res,200,{token:payload.token,redirect_url:payload.redirect_url});
      }
      if(req.method==='POST' && pathname==='/api/webhooks/midtrans') {
        const b=await bodyJson(req);const key=process.env.MIDTRANS_SERVER_KEY;if(!key)return send(res,503,{error:'Gateway tidak dikonfigurasi.'});const expected=crypto.createHash('sha512').update(`${b.order_id}${b.status_code}${b.gross_amount}${key}`).digest('hex');if(expected!==b.signature_key)return send(res,401,{error:'Signature tidak valid.'});const order=db.orders.find(o=>o.id===b.order_id);if(!order)return send(res,404,{error:'Pesanan tidak ditemukan.'});
        const status=b.transaction_status;const before=order.paymentStatus;
        if(['settlement','capture'].includes(status)){order.paymentStatus='Dibayar';recordPaidOrder(order,'Midtrans');}
        else if(status==='pending'&&before!=='Dibayar')order.paymentStatus='Menunggu pembayaran';
        else if(['cancel','expire','deny'].includes(status)&&before!=='Dibayar')order.paymentStatus='Gagal';
        order.paymentUpdatedAt=new Date().toISOString();addNotification(order.userId,'Pembayaran diperbarui',`Status pembayaran ${order.id}: ${order.paymentStatus}`,'order');saveDb();return send(res,200,{ok:true,paymentStatus:order.paymentStatus});
      }
      if(req.method==='GET' && pathname==='/api/admin/export/providers.csv') {const admin=requireUser(req,res,'admin');if(!admin)return;const rows=[['id','nama','peran','telepon','spesialisasi','rating','jumlah_ulasan','status'],...db.providers.map(p=>[p.id,p.name,p.role,p.phone,p.specialty,p.rating,p.reviews,p.status])];const csv='\uFEFF'+rows.map(r=>r.map(csvEscape).join(',')).join('\r\n');res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="petpaw-penyedia.csv"'});return res.end(csv);}
      if(req.method==='GET' && pathname==='/api/admin/export/transactions.csv') {const admin=requireUser(req,res,'admin');if(!admin)return;const rows=[['id','jenis','kategori','deskripsi','nominal','tanggal','referensi','provider_id','provider_nama'],...db.transactions.map(t=>[t.id,t.type,t.category,t.description,t.amount,t.date,t.refId,t.providerId||'',db.providers.find(p=>p.id===t.providerId)?.name||''])];const csv='\uFEFF'+rows.map(r=>r.map(csvEscape).join(',')).join('\r\n');res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="petpaw-transaksi.csv"'});return res.end(csv);}
      return send(res,404,{error:'API route tidak ditemukan.'});
    }
    const safePath=path.resolve(ROOT,pathname==='/'?'index.html':'.'+pathname);
    const relativePath=path.relative(ROOT,safePath);if(relativePath.startsWith('..')||path.isAbsolute(relativePath))return send(res,403,{error:'Forbidden'});
    fs.readFile(safePath,(err,data)=>{if(err){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('404 - Petpaw file not found');return;}res.writeHead(200,{'Content-Type':MIME[path.extname(safePath)]||'application/octet-stream','Cache-Control':['.html','.css','.js','.webmanifest'].includes(path.extname(safePath))?'no-cache':'public, max-age=3600'});res.end(data);});
  } catch(e) { console.error(e); if(!res.headersSent)send(res,500,{error:'Terjadi kesalahan pada server.',detail:process.env.NODE_ENV==='development'?e.message:undefined}); }
}

async function vercelHandler(req, res) {
  try {
    if (IS_VERCEL && (!SESSION_SECRET || SESSION_SECRET.length < 32)) throw new Error('SESSION_SECRET wajib diisi minimal 32 karakter di Vercel.');
    await loadDb();
    return handleRequest(req, res);
  } catch (error) {
    console.error('Petpaw request initialization failed:', error.message);
    if (!res.headersSent && !res.writableEnded) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: error.message || 'Petpaw belum siap. Periksa konfigurasi hosting.' }));
    }
  }
}

if (require.main === module) {
  loadDb().then(() => {
    const server = http.createServer(vercelHandler);
    server.listen(PORT, () => {
      console.log(`Petpaw berjalan di http://localhost:${PORT}`);
      checkAppointmentReminders();
      ensureDailyBackup().catch(() => {});
      setInterval(checkAppointmentReminders, 60000);
      setInterval(() => ensureDailyBackup().catch(() => {}), 60 * 60 * 1000);
    });
  }).catch(error => { console.error(error); process.exit(1); });
}

module.exports = vercelHandler;
