/*
 * The ISO/IEC 27001 seal, drawn in SVG. It takes the text colour of wherever it sits (styles: .seal in
 * globals.css), so the same seal works on the light Why IGG board and in the dark footer.
 * With a label it is announced as an image; without one it is decorative, for when text beside it says the same.
 */
export default function IsoSeal({ label, className }: { label?: string; className?: string }) {
  return (
    <svg
      className={className ? `gb-seal ${className}` : 'gb-seal'}
      viewBox="0 0 48 48"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <circle cx="24" cy="24" r="22.5" />
      <circle cx="24" cy="24" r="18.5" />
      <text x="24" y="23" textAnchor="middle">ISO</text>
      <text x="24" y="32.5" textAnchor="middle" className="gb-seal__num">27001</text>
    </svg>
  );
}
