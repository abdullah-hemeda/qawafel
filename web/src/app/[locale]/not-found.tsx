import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container stack" style={{ alignItems: 'center', gap: 16, paddingBlock: 96, textAlign: 'center' }}>
      <h1 className="display-l">الصفحة دي مش موجودة</h1>
      <p className="body-l">يمكن الدليل خد طريق تاني. ارجع للرئيسية.</p>
      <Link href="/ar" className="btn btn--primary btn--l">الرئيسية</Link>
    </div>
  );
}
