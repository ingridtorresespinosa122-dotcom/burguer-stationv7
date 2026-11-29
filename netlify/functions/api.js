const {dispatch}=require('../../server');
exports.handler=async event=>{
 const path=event.path.replace(/^\/\.netlify\/functions\/api(?=\/|$)/,'/api');
 const query=event.rawQuery?('?'+event.rawQuery):new URLSearchParams(event.queryStringParameters||{}).toString();
 const url=path+(query?(query.startsWith('?')?query:'?'+query):'');
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)return {statusCode:503,body:JSON.stringify({error:'Configura Supabase'})};
 return dispatch({url,method:event.httpMethod,headers:event.headers,body:event.isBase64Encoded?Buffer.from(event.body||'','base64').toString():event.body||''});
};
