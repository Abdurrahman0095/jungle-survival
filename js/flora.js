export function jungle(g, random) {
    function palm(x, z, h, collide = true, y = 0) {
        const trunkRadius = 0.025 * h;
        const lean = (random()-.5)*.24;
        const segments = 10, dh=h/segments;
        for(let i=0;i<segments;i++){
            const r=trunkRadius*(1.15-.045*i);
            g.cylinder(x+lean*dh*(i+.5),y+dh*(i+.5),z,r*.86,r*1.08,dh*1.06,8,i%2 ? 0x67503b : 0x77583e,0,0,-lean);
        }
        if(collide) g.solid(x+lean,y+h/2,z,trunkRadius*2,h,trunkRadius*2);
        x+=lean*h;
        const steps=9,dt=1/steps,fronds=14;
        const palette=[0x235f3e,0x307c3b,0x4a923a,0x6da432,0x96bf39];
        for(let f=0;f<fronds;f++){
            const rise=.26+f*.08;
            const len=(.43+random()*.14)*h*(1-f*.018);
            const angle=f*2.4+random()*.25;
            const col=palette[Math.floor(f/3)];
            const pt = (t, w, drop) => {
                const spineX = x + len * t * Math.cos(angle);
                const spineZ = z + len * t * Math.sin(angle);
                const spineY = y + h + len * (rise * t - 0.8 * t * t);
                const laterX = spineX + w * (-Math.sin(angle));
                const laterZ = spineZ + w * Math.cos(angle);
                const laterY = spineY + drop;
                return [laterX, laterY, laterZ];
            };
            for (let i = 0; i < steps; i++) {
                const t0 = i * dt, t1 = t0 + dt;
                const s0 = pt(t0, 0, 0), s1 = pt(t1, 0, 0);
                const w = .14*len*(.2+.8*Math.sin(Math.PI*t1));
                for(const side of [-1,1]){
                    const a=pt(t0+.11,w*side,-w*.44);
                    const b=pt(t1+.085,w*.93*side,-w*.55);
                    g.tri(s0,s1,a,col);
                    g.tri(s1,b,a,col+0x040704);
                }
            }
        }
    }

    function fern(x,z,size,y=0) {
        const color=[0x26724b,0x358844,0x619c31,0x135940][Math.floor(random()*4)];
        for(let i=0;i<10;i++){
            const a=i*2.4, dx=Math.sin(a), dz=Math.cos(a);
            const len=(.98-i*.073)*size, h=(.32+i*.08)*size;
            const base=[x,y,z], tip=[x+len*dx,y+h*.93,z+len*dz];
            const mid=[x+len*.48*dx,y+h*.75,z+len*.48*dz];
            for(const side of [-1,1]){
                const edge=[mid[0]+dz*size*.14*side,y+h*.63,mid[2]-dx*size*.14*side];
                g.tri(base,mid,edge,color);
                g.tri(mid,tip,edge,color+0x101003);
            }
        }
    }
    function grass(x,z,h,y=0){
        for(let i=0;i<7;i++){
            const a=i*2.4, dx=Math.cos(a)*h, dz=Math.sin(a)*h;
            g.tri([x,y,z],[x+dx*.5,y+h*(.45+random()*.55),z+dz*.5],
                [x-dz*.24,y,z+dx*.24],i%2?0x759c31:0x507e26);
        }
    }
    return {palm,fern,grass};
}
