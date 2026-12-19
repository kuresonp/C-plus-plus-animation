// Island Chief | freestanding C++17. Units: illustration pixels, Y down, Z toward camera.
// clang++ --target=wasm32 -O3 -nostdlib -Wl,--no-entry -Wl,--export-all -Wl,--allow-undefined rig.cpp -o rig.wasm
extern "C" double sin(double), cos(double);
struct V { double x,y,z; V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};} };
static V pitch(V p,double a){return{p.x,p.y*cos(a)-p.z*sin(a),p.y*sin(a)+p.z*cos(a)};}
static V roll(V p,double a){return{p.x*cos(a)-p.y*sin(a),p.y*cos(a)+p.x*sin(a),p.z};}
static V yaw(V p,double a){return{p.x*cos(a)+p.z*sin(a),p.y,p.z*cos(a)-p.x*sin(a)};}
static V joints[16],screen[16];
extern "C" double* pose(double time,int action,double view){
 const double t=time*6.28318530718;
 bool walk=action==1, run=action==2, jump=action==3, wave=action==4, dance=action==5;
 double phase=run?2*t:t, s=sin(phase), c=cos(phase), bounce=jump?(sin(t)>0?sin(t):0):0;
 double bob=walk?6*s*s:run?16*s*s:jump?78*bounce:dance?12*s*s:0;
 double tilt=dance?.14*s:wave?.045*sin(t/2):.012*sin(t/4);
 V root={dance?18*s:0,343-bob,0};
 auto body=[=](V p){return root+roll(pitch(p,run?-.17:walk?-.055:0),tilt);};
 joints[0]=root; joints[1]=body({0,-154+2*sin(t/2),0});
 joints[2]=joints[1]+roll({0,-96+1.5*sin(t/2),0},tilt+(dance?.12*s:.02*sin(t/2)));
 for(int i=0;i<2;i++){
  double d=i?1:-1, stride=d*s, leg=walk?.59*stride:run?.96*stride:jump?.52*bounce:dance?.26*stride:0;
  double knee=(run?1.25:walk?.53:0)*(d*c>0?d*c:0)+bounce*.98;
  int k=3+i*6;
  joints[k]=root+V{d*45,14,0};
  joints[k+1]=joints[k]+pitch({0,60,0},leg);
  joints[k+2]=joints[k+1]+pitch({0,62,0},leg-knee);
  joints[k+3]=body({d*80,-166,7});
  double arm=walk?-.55*stride:run?-.98*stride:0;
  double spread=wave&&!i?1.95:jump?bounce*2.38:dance?1.2+.85*stride:.16;
  V upper=roll(pitch({0,64,0},arm),-d*spread);
  V lower=roll(pitch({0,59,0},arm+(run?1.22:walk?.32:.13)),-d*(wave&&!i?3.1+.55*sin(2*t):dance?2.1+.72*stride:jump?spread:-.13));
  joints[k+4]=joints[k+3]+upper; joints[k+5]=joints[k+4]+lower;
 }
 for(int i=0;i<15;i++)screen[i]=yaw(joints[i],view);
 screen[15]={tilt,tilt+(dance?.12*s:.018*sin(t/2)),bounce};
 return &screen[0].x;
}
