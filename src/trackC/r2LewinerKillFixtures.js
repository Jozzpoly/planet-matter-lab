// Deterministic current-Lewiner topology kill fixtures discovered by the
// 2026-09-13 pressure sweep. Values use the MC33 corner order:
// [F000,F010,F110,F100,F001,F011,F111,F101].
export const R2_LEWINER_KILL_SEED = 0x5b0b2026;

export const R2_LEWINER_KILL_FIXTURES = Object.freeze([
  Object.freeze({
    id:'lewiner-kill-001', attemptIndex:12, signMask:0x3d,
    values:[0.25759640929399075,-1.1402650538355545,4.233713500589148,0.010830247886802357,0.18094521403421363,0.02582562116104001,-0.07535467471055265,-7.520104606340561],
    direct:[{loops:['019'],genus:0},{loops:['57AB'],genus:0}],
    refined:[{loops:['019','57AB'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-002', attemptIndex:128, signMask:0xc1,
    values:[8.97689245486418,-0.05353148181937123,-0.11234641841396566,-0.8935656734982951,-2.009428250520339,-1.6374659811242374,1.2446723405495914,0.10741627250515463],
    direct:[{loops:['038'],genus:0},{loops:['57AB'],genus:0}],
    refined:[{loops:['038','57AB'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-003', attemptIndex:150, signMask:0x35,
    values:[0.10532624017072345,-0.35328648624576464,2.493043664700845,-1.7273343513114858,1.0915579221951568,0.03643055046840457,-1.4921431092403983,-0.8643772961557072],
    direct:[{loops:['03579'],genus:0},{loops:['12A'],genus:0}],
    refined:[{loops:['03579','12A'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-004', attemptIndex:181, signMask:0xeb,
    values:[7.79350895380436,1.326067292089418,-0.2100667711902945,0.03510375894002307,-0.10911995906452802,0.09150543694211848,0.04105340395700648,0.3424824434997927],
    direct:[{loops:['12A','478'],genus:0}],
    refined:[{loops:['12A'],genus:0},{loops:['478'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-005', attemptIndex:405, signMask:0x45,
    values:[1.5846317804971586,-0.5928736922479676,0.1946117491634926,-1.4116521120408887,-0.5488079059009867,-0.010553940272902133,6.439638546075046,-0.3875681453760166],
    direct:[{loops:['038'],genus:0},{loops:['1256'],genus:0}],
    refined:[{loops:['038','1256'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-006', attemptIndex:445, signMask:0xc2,
    values:[-0.03700422100111161,0.3651768291002343,-0.08197368823754372,-0.19005451638421192,-0.6823634692719368,-0.06110864678790441,0.012968966748002974,0.9591243014322416],
    direct:[{loops:['019'],genus:0},{loops:['57AB'],genus:0}],
    refined:[{loops:['019','57AB'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-007', attemptIndex:447, signMask:0xeb,
    values:[1.0831417329602304,0.07924869527654431,-0.49857733018181927,0.35934197345312496,-0.25385900365865516,0.33357320788437794,0.013205414992884771,0.11363773087633926],
    direct:[{loops:['12A','478'],genus:0}],
    refined:[{loops:['12A'],genus:0},{loops:['478'],genus:0}],
  }),
  Object.freeze({
    id:'lewiner-kill-008', attemptIndex:456, signMask:0x7d,
    values:[0.7703760854060822,-0.0403570641856781,2.8541577052248464,0.07391417796040221,7.182876510836126,0.044796853533465464,2.830938634258531,-0.015927984071422336],
    direct:[{loops:['019','67B'],genus:0}],
    refined:[{loops:['019'],genus:0},{loops:['67B'],genus:0}],
  }),
]);
