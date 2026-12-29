import './InquiryIcon.css';

export function InquiryIcon({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return <img src="/communication.png" className={`inquiry-cta-icon inquiry-cta-icon--${tone}`} alt="" aria-hidden="true" width={26} height={26} draggable={false} />;
}

export default InquiryIcon;
