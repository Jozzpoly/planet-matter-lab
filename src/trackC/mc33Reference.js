import { mc33ArrayToObject } from './trilinear.js';

const ROTATE_FACE_CYCLIC = Object.freeze([
  [0,1,2,3,4,5,6,7],
  [1,2,3,0,5,6,7,4],
  [2,3,0,1,6,7,4,5],
  [3,0,1,2,7,4,5,6],
]);

function sameStrictSign(a, b, c) { return Math.sign(a) !== 0 && Math.sign(a) === Math.sign(b) && Math.sign(a) === Math.sign(c); }

export function interiorTestPaper(diagonal, input) {
  if (!Number.isInteger(diagonal) || diagonal < 0 || diagonal > 3) throw new Error('diagonal must be 0..3');
  const p = ROTATE_FACE_CYCLIC[diagonal].map((idx) => input[idx]);
  const [A0,B0,C0,D0,A1,B1,C1,D1] = p;
  const dA=A1-A0, dB=B1-B0, dC=C1-C0, dD=D1-D0;
  const a=dA*dC-dB*dD;
  if (!(a < 0)) return false;
  const b=C0*dA+A0*dC-D0*dB-B0*dD;
  const t=-b/(2*a);
  if (!(t>0 && t<1)) return false;
  const At=A0+dA*t, Bt=B0+dB*t, Ct=C0+dC*t, Dt=D0+dD*t;
  return At*Ct > Bt*Dt && sameStrictSign(At,Ct,A0);
}

export function interiorTestPaper13(diagonal, input) {
  if (!Number.isInteger(diagonal) || diagonal < 0 || diagonal > 3) throw new Error('diagonal must be 0..3');
  const p = ROTATE_FACE_CYCLIC[diagonal].map((idx) => input[idx]);
  const [A0,B0,C0,D0,A1,B1,C1,D1] = p;
  const dA=A1-A0, dB=B1-B0, dC=C1-C0, dD=D1-D0;
  const a=dA*dC-dB*dD;
  if (!(a < 0)) return 0;
  const b=C0*dA+A0*dC-D0*dB-B0*dD;
  const t=-b/(2*a);
  if (!(t>0 && t<1)) return 0;
  const At=A0+dA*t, Bt=B0+dB*t, Ct=C0+dC*t, Dt=D0+dD*t;
  if (!(At*Ct > Bt*Dt) || At*Ct < 0) return 0;
  return Math.sign(At) === Math.sign(A0) ? 2 : 1;
}

export function interiorTestVega(diagonal, v) {
  let At=v[4]-v[0], Bt=v[5]-v[1], Ct=v[6]-v[2], Dt=v[7]-v[3];
  let t=At*Ct-Bt*Dt;
  if (Object.is(t,-0) || t < 0) { if (diagonal & 1) return false; }
  else if (!(diagonal & 1) || t === 0) return false;
  t=0.5*(v[3]*Bt-v[2]*At+v[1]*Dt-v[0]*Ct)/t;
  if (t>0 && t<1) {
    At=v[0]+At*t; Bt=v[1]+Bt*t; Ct=v[2]+Ct*t; Dt=v[3]+Dt*t;
    const ac=Ct*At, bd=Dt*Bt;
    if (diagonal & 1) {
      if (ac < bd && !(bd < 0)) return Math.sign(Bt) === Math.sign(v[diagonal]);
    } else if (ac > bd && !(ac < 0)) return Math.sign(At) === Math.sign(v[diagonal]);
  }
  return false;
}

export function interiorTestVega13(diagonal, v) {
  let At=v[4]-v[0], Bt=v[5]-v[1], Ct=v[6]-v[2], Dt=v[7]-v[3];
  let t=At*Ct-Bt*Dt;
  if (Object.is(t,-0) || t < 0) { if (diagonal & 1) return 0; }
  else if (!(diagonal & 1) || t === 0) return 0;
  t=0.5*(v[3]*Bt-v[2]*At+v[1]*Dt-v[0]*Ct)/t;
  if (t>0 && t<1) {
    At=v[0]+At*t; Bt=v[1]+Bt*t; Ct=v[2]+Ct*t; Dt=v[3]+Dt*t;
    const ac=Ct*At, bd=Dt*Bt;
    if (diagonal & 1) {
      if (ac < bd && !(bd < 0)) return 1 + (Math.sign(Bt) === Math.sign(v[diagonal]) ? 1 : 0);
    } else if (ac > bd && !(ac < 0)) return 1 + (Math.sign(At) === Math.sign(v[diagonal]) ? 1 : 0);
  }
  return 0;
}

export function faceDecider(A,B,C,D) { return A*C-B*D; }

export const PUBLISHED_VEGA_CASE10_NEGATIVE_FIXTURES = Object.freeze([
  { id:'vega-fig7-a', values:[-7,-6,2,3,2,3,-7,-6], expectedJoined:false },
  { id:'vega-fig7-b', values:[-12,-10,2,3,4,6,-6,-5], expectedJoined:false },
]);

export function classifySignsMc33(values) {
  return values.reduce((bits, v, i) => bits | ((v > 0 ? 1 : 0) << i), 0);
}

export function verifyTrilinearConvention(values) {
  const o=mc33ArrayToObject(values);
  return { F000:o['000'],F010:o['010'],F110:o['110'],F100:o['100'],F001:o['001'],F011:o['011'],F111:o['111'],F101:o['101'] };
}

export function faceTestsVega(ind, v) {
  const face=[0,0,0,0,0,0];
  if(ind&0x80){
    face[0]=((ind&0xCC)===0x84?(v[0]*v[5]<v[1]*v[4]?-1:1):0);
    face[3]=((ind&0x99)===0x81?(v[0]*v[7]<v[3]*v[4]?-1:1):0);
    face[4]=((ind&0xF0)===0xA0?(v[0]*v[2]<v[1]*v[3]?-1:1):0);
  } else {
    face[0]=((ind&0xCC)===0x48?(v[0]*v[5]<v[1]*v[4]?1:-1):0);
    face[3]=((ind&0x99)===0x18?(v[0]*v[7]<v[3]*v[4]?1:-1):0);
    face[4]=((ind&0xF0)===0x50?(v[0]*v[2]<v[1]*v[3]?1:-1):0);
  }
  if(ind&0x02){
    face[1]=((ind&0x66)===0x42?(v[1]*v[6]<v[2]*v[5]?-1:1):0);
    face[2]=((ind&0x33)===0x12?(v[3]*v[6]<v[2]*v[7]?-1:1):0);
    face[5]=((ind&0x0F)===0x0A?(v[4]*v[6]<v[5]*v[7]?-1:1):0);
  } else {
    face[1]=((ind&0x66)===0x24?(v[1]*v[6]<v[2]*v[5]?1:-1):0);
    face[2]=((ind&0x33)===0x21?(v[3]*v[6]<v[2]*v[7]?1:-1):0);
    face[5]=((ind&0x0F)===0x05?(v[4]*v[6]<v[5]*v[7]?1:-1):0);
  }
  return face;
}

export function selectCase13Vega(v) {
  const face=faceTestsVega(165,v);
  if(Math.abs(face.reduce((a,b)=>a+b,0))!==0) return {kind:'not-13.4-or-13.5',face};
  const k=((face[1]<0)?2:0)|((face[5]<0)?1:0);
  if(face[0]*face[1]===face[5]) return {kind:'13.4',face,k};
  const interior=interiorTestVega13(k,v);
  return {kind:interior===0?'13.5.1':'13.5.2',face,k,interior};
}
