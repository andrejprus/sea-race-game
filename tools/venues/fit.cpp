// Offline course editor.  Input is one design brief per line (see fit.mjs).
// Metres, canonical direction. X is toward the inside of the planned bend.
// The game reads the resulting reviewed control cages. No optimizer runs in a race.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <iomanip>
#include <string>
#include <random>
#include <vector>
using namespace std;
constexpr double tau=6.283185307179586;
constexpr int N=32, M=10, K=128;
struct V {
  double x=0,z=0;
  V operator+(V v)const{return {x+v.x,z+v.z};}
  V operator-(V v)const{return {x-v.x,z-v.z};}
  V operator*(double t)const{return {x*t,z*t};}
  V turn()const{return {z,-x};}
  double dot(V v)const{return x*v.x+z*v.z;}
  double cross(V v)const{return z*v.x-x*v.z;}
  double sq()const{return x*x+z*z;}
  double len()const{return sqrt(sq());}
  V unit()const{return *this*(1/len());}
};
using Cage=array<V,N>;
double sq(double x){return x*x;}
double excess(double x){return x>0?x*x:0;}
struct Span{V p,t;double k;};
struct Fit {
  string id,style;
  uint64_t seed;
  int n,side;
  double L,opening,far,from,to,first,gap,H,R,peak,skew,lean,wind;
  double cm;
  Cage guide;
  double fidelity;
  array<V,32> targets;
  double desired[9]{};
  mt19937 gen;
  double rand(){return (double)gen()/gen.max();}
  double noise(){return rand()+rand()+rand()-1.5;}
  Span at(double p)const{
    double s=p*L;int i=min((int)(p*K),K-1);
    auto a=u[i],b=u[i+1]; double f=p*K-i;
    return {a.p+(b.p-a.p)*f,(a.t+(b.t-a.t)*f).unit(),a.k+(b.k-a.k)*f};
  }
  Span u[K+1];
  double scale;
  double oldLen;
  void sample(const Cage &c){
    int m=0;
    Span t[N*M+1]; double d[N*M+1];
    d[0]=0;
    for(int i=0;i<n;i++){
      V a=c[(i+n-1)%n],b=c[i],cc=c[(i+1)%n],e=c[(i+2)%n];
      V p0=(a+b*4+cc)*(1./6), p1=(cc-a)*.5,p2=(a-b*2+cc)*.5,p3=(e-cc*3+b*3-a)*(1./6);
      for(int j=0;j<M;j++){
        double v=(double)j/M;
        V p=p0+(p1+(p2+p3*v)*v)*v,f=p1+(p2*2+p3*(3*v))*v,bend=p2*2+p3*(6*v);
        const double inv=1/sqrt(max(.01,f.sq()));
        t[m]={p,f*inv,f.cross(bend)*inv*inv*inv};
        if(m)d[m]=d[m-1]+(p-t[m-1].p).len();
        m++;
      }
    }
    t[m]=t[0];d[m]=d[m-1]+(t[0].p-t[m-1].p).len();
    oldLen=d[m];scale=L/oldLen;
    cm=0;
    for(int i=0;i<=m;i++)cm=max(cm,abs(t[i].k)/scale);
    for(int i=0,j=0;i<=K;i++){
      double s=d[m]*i/K;
      while(j<m-1&&d[j+1]<s)j++;
      double a=(s-d[j])/max(.001,d[j+1]-d[j]);
      u[i]={(t[j].p+(t[j+1].p-t[j].p)*a)*scale,(t[j].t+(t[j+1].t-t[j].t)*a).unit(),(t[j].k+a*(t[j+1].k-t[j].k))/scale};
    }
  }
  double loss(const Cage &c,bool verbose=false){
    sample(c);
    // Keep an approach, overtake width, minimum bend radius and repeatable runout.
    double E=excess(cm*100-1.78)*450+sq((oldLen-L)/38);
    for(int i=0;i<n;i++){
      double length=(c[i]-c[(i+n-1)%n]).len()*scale;
      E+=excess((length-181)/21)+excess((54-length)/8);
    }
    double turn=0;
    for(int i=0;i<K;i++){
      const double p=(double)i/K,k=u[i].k;
      const double d=min(p,1-p)*L;
      if(d<48){
        E+=sq((u[i].p.x)/2)+sq(k*350);
        if(d>22)E+=sq(u[i].t.x*22);
      }
      double cur=100*k;
      turn+=k*L/K;
      E+=.016*sq(cur)+excess(abs(cur)-1.58)*2;
      if(i)E+=sq(85*(k-u[i-1].k))*.14;
      if(i%3==0)for(int j=i+12;j<=min(K-1,i+K-12);j+=3){
        const double r=(u[i].p-u[j].p).sq();
        if(r<13225)E+=excess((115-sqrt(r))/4);
      }
    }
    E+=sq((turn-tau)*10);
    if(fidelity>0) {
      // Preserve the artist's reach, negative space and change of direction.
      // Compare at equal arc stations, independent of vertex spacing.
      for(int i=1;i<32;i++)E+=fidelity*(u[4*i].p-targets[i]).sq()/790;
      // Preserve distinct switchbacks even when the station moved by a few m.
      for(int i=0;i<8;i++){
        V a=u[16*i].t,b=u[16*(i+1)].t;
        double angle=atan2(a.cross(b),a.dot(b)),delta=angle-desired[i];
        E+=fidelity*(1-cos(delta))*1.6;
      }
    }
    const double center=(from+to)/2;
    // The branch is a chord with two tapered mouths. Sample its actual length
    // and curvature instead of judging a lateral shift at the middle only.
    V old,oldF;
    double blen=0,bmax=0,mainLen=L*(to-from),buck=0;
    for(int i=0;i<=30;i++){
      double f=i/30., p=from+f*(to-from);
      Span a=at(p);
      const double h=peak*sq(sin(tau*.5*f))*(1+skew*(f-.5)+lean*sin(tau*f));
      V q=a.p+a.t.turn()*h;
      if(i){
        V t=q-old;
        double ds=t.len();
        blen+=ds;
        if(i>1){
          double k=abs(t.unit().cross(oldF))/max(ds,.1);
          bmax=max(bmax,k); E+=excess(100*k-2.25)*19;
        }
        oldF=t.unit();
        E+=excess(1.7-3*ds/(mainLen/30))*18;
      }
      for(int j=0;j<K;j+=4){
        double sep=abs(p*L-j*L/K);
        if(min(sep,L-sep)<145)continue;
        double r=(u[j].p-q).sq();
        if(r<10000)E+=excess((100-sqrt(r))/5);
      }
      old=q;
      double desired=.002+.006*sq(sin(tau*.5*f));
      E+=sq((a.k-desired)*100)*.36+excess(100*a.k-1.09)*23;
    }
    double gain=1-blen/mainLen;
    E+=excess((.096-gain)*280)+excess((gain-.182)*116)+excess((bmax-.028)*245);
    // Framing and approach. The profile includes the second water envelope.
    Span a=at(center);
    double margin=R+gap+peak+39;
    V pivot=a.p+a.t.turn()*margin;
    double closest=1e6;
    for(int j=0;j<K;j++){
      double p=(double)j/K;
      double dist=(u[j].p-pivot).len()-47;
      if(p>from&&p<to){
        double f=(p-from)/(to-from);
        double h=peak*sq(sin(tau*.5*f))*(1+skew*(f-.5)+lean*sin(tau*f));
        dist=min(dist,(u[j].p+u[j].t.turn()*h-pivot).len()-37);
      }
      closest=min(closest,dist);
    }
    double angle=atan2(pivot.x,pivot.z);
    const double range=pivot.len();
    E+=excess((R+5-closest)/4)*3+
       excess((abs(angle-.245)-.205)*26)+excess(((H>75?H*2.35:108)-range)/8)+
       excess((range-min(330.,H*8+85))/14)+sq((range-(H>65?272:176))/80);
    for(double p:{from-.04,to+.04}){
      Span look=at(p);
      V diff=(pivot-look.p).unit();
      E+=excess((.81-(p<center?1:-1)*look.t.dot(diff))*7);
    }
    if(fidelity>0) {
      E+=excess(cm*100-1.82)*1700+excess((R+5-closest)/2)*5+
         excess((abs(angle-.43)-.15)*58)+excess((range-min(363.,H*8+146))/8);
      // Reject a control polygon that has collapsed at the entrance to a
      // switchback. This is cheaper than discovering a turn inside the rails.
      for(int i=1;i<=K;i++){
        V t=u[i].t,prev=u[i-1].t;
        E+=excess((1-t.dot(prev))-.061)*1800;
      }
    }
    // A sketch digit describes the intended signed bend of each section.
    // Station by station, allow the safety constraints to override that sketch.
    for(int i=0;i<8;i++){
      const double x=i<4?.076+(from-.088)*(i+.32)/4:
        to+.006+(.932-to)*(i-3.68)/4;
      double t=(style[i]-'4')*.0045;
      E+=sq((at(x).k-t)*135)*2.1;
    }
    E+=sq((at(abs(first)).k-copysign(.012,first))*111);
    E+=sq((at(opening).k)*115)+sq((at(far).k)*116);
    if(verbose)cerr<<id<<" L="<<L<<" R="<<1/cm<<" gain="<<gain<<" maxBK="<<bmax<<" H=("<<pivot.x<<","<<pivot.z<<") clearance="<<closest-R<<" heading="<<angle*360/tau<<" E="<<E<<"\n";
    return E;
  }
  void solve(int trials,int steps){
    gen.seed(seed);
    if(fidelity>0) {
      sample(guide);
      for(V &a:guide)a=a*scale;
      for(int i=0;i<32;i++)targets[i]=u[4*i].p;
      for(int i=0;i<8;i++){
        V a=u[16*i].t,b=u[16*(i+1)].t;
        desired[i]=atan2(a.cross(b),a.dot(b));
      }
    }
    double best=1e12;
    Cage choice;
    for(int run=0;run<trials;run++){
      Cage c;
      double base=L/tau, factor=.76+.54*rand();
      for(int i=0;i<n;i++){
        double t=i*tau/n,rx=(1-cos(t))*factor;
        c[i]=V{rx+noise()*.135,sin(t)/factor+rx*(wind+noise()*.085)+noise()*.085}*base;
      }
      c[0]={0,0}; c[1]={0,L/n};c[n-1]={0,-L/n};
      if(fidelity>0){
        c=guide;
        if(run>0)for(int j=2;j<n-1;j++) c[j]=c[j]+V{noise()*23,noise()*23};
      }
      if(run>1&&run%2)c=choice;
      double e=loss(c);
      for(int a=0;a<steps;a++){
        double heat=1.-a/(double)steps;
        double step=30*heat*heat+.55;
        int j=1+gen()%(n-1);
        V start=c[j];
        if(j!=1&&j!=n-1) c[j].x+=step*noise();
        c[j].z+=step*noise();
        if(j==1)c[j].z=max(55.,min(164.,c[j].z));
        if(j==n-1)c[j].z=min(-55.,max(-164.,c[j].z));
        double result=loss(c);
        if(result<best){best=result;choice=c;}
        if(result<e||rand()<exp((e-result)/(.001+2.6*pow(heat,3))))e=result;
        else c[j]=start;
      }
    }
    loss(choice,true);
    V center;
    for(int j=0;j<n;j++)center=center+choice[j]*(1./n);
    cout<<"    "<<id<<": ["<<peak<<","<<skew<<","<<lean<<", [";
    for(int j=0;j<n;j++){
      auto p=(choice[j]-center)*scale;
      cout<<(j?",":"")<<"["<<round(-side*p.x*10)/10<<","<<round(p.z*10)/10<<"]";
    }
    cout<<"]],\n"<<flush;
  }
};
int main(int argc,char**argv){
  Fit f;
  while(cin>>f.id>>f.seed>>f.n>>f.side>>f.L>>f.opening>>f.far>>f.from>>f.to>>f.first>>f.gap>>f.H>>f.R>>f.peak>>f.skew>>f.lean>>f.wind>>f.style>>f.fidelity){
    if(f.n<10 || f.n>N)return 2;
    if(f.fidelity)for(int i=0;i<f.n;i++)if(!(cin>>f.guide[i].x>>f.guide[i].z))return 3;
    f.solve(argc>1&&atoi(argv[1])?atoi(argv[1]):f.fidelity?9:6,
            argc>2&&atoi(argv[2])?atoi(argv[2]):f.fidelity?8400:4200);
  }
}
