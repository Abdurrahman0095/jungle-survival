// Original cut-corner lettering. The small chips are fixed between frames.
const glyphs = {
  J:'M5 0H63V88L51 100H12L0 88V58H22V80H40V20H5Z',
  U:'M0 0H23V80H41V0H64V88L52 100H12L0 88Z',
  N:'M0 0H22L45 53V0H65V100H44L20 47V100H0Z',
  G:'M63 34H41V20H22V80H41V63H31V45H63V100H12L0 88V12L12 0H52L63 11Z',
  L:'M0 0H23V80H58V100H0Z',
  E:'M0 0H60V20H22V39H53V59H22V80H60V100H0Z',
  S:'M63 32H41V19H22V38L52 42 63 53V89L52 100H11L0 89V68H22V81H41V61L11 57 0 46V11L11 0H52L63 11Z',
  R:'M0 0H52L63 11V54L53 64 66 100H42L31 66H22V100H0ZM22 19V47H41V19Z',
  V:'M0 0H23L34 73 45 0H68L48 100H20Z',
  I:'M0 0H23V100H0Z',
  A:'M0 100L20 0H49L69 100H46L44 83H25L22 100ZM28 64H41L34 22Z'
};
function word(text, y, height, color) {
  let x=0, paths='';
  for(const letter of text){
    paths+='<path transform="translate('+x+' 0)" d="'+glyphs[letter]+'"/>';
    x+=({I:23,L:58,E:60,A:69,V:68,R:66,N:65}[letter]??64)+7;
  }
  return '<g transform="translate(0 '+y+') scale('+470/(x-7)+' '+height/100+')" fill="'+color+'">'+paths+'</g>';
}
let seed=93, cuts='';
const random=()=> (seed=seed*16807%2147483647)/2147483647;
for(let i=0;i<1500;i++){
  const w=.23+random()**6*3.1;
  cuts+='M'+(random()*490|0)+' '+(random()*201|0)+'l'+w+' -0.5 -0.25 '+(.35+random())+'Z';
}
document.querySelector('#title').innerHTML =
  '<defs><mask id="ink"><rect width="490" height="201" fill="white"/><path d="'+cuts+'"/></mask></defs>'+
  '<g mask="url(#ink)" fill-rule="evenodd"><g transform="translate(18 0) skewX(-5)">'+
  word('JUNGLE',0,103,'#f8f6e5')+word('SURVIVAL',111,90,'#c0fa46')+'</g></g>';
