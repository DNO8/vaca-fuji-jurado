// Signing is excluded from the public jury deployment.
export default function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'READ_ONLY'});}
 return res.status(503).json({error:'SPONSOR_NOT_CONFIGURED'});
}
