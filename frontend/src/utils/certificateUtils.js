/**
 * Client-side high-resolution PNG certificate generator for verified skills.
 */
export function downloadSkillCertificate({
  studentName = 'Candidate',
  skillName = 'Technical Skill',
  scorePercentage = 85,
  proficiency = 'Verified',
  issuedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
  portfolioUrl = '',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const grad = ctx.createLinearGradient(0, 0, 1200, 760);
  grad.addColorStop(0, '#090d1a');
  grad.addColorStop(0.55, '#0f172a');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 760);

  ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 1144, 704);

  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, 1116, 676);

  ctx.fillStyle = 'rgba(99, 102, 241, 0.18)';
  ctx.fillRect(80, 76, 360, 40);
  ctx.fillStyle = '#a5b4fc';
  ctx.font = 'bold 16px Inter, system-ui, sans-serif';
  ctx.fillText('CAREERPILOT AI  •  VERIFIED CREDENTIAL', 96, 102);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px Inter, system-ui, sans-serif';
  ctx.fillText('Certificate of Technical Proficiency', 80, 195);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px Inter, system-ui, sans-serif';
  ctx.fillText('This credential certifies that', 80, 255);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px Inter, system-ui, sans-serif';
  ctx.fillText(String(studentName).slice(0, 42), 80, 325);

  ctx.fillStyle = '#6366f1';
  ctx.fillRect(80, 352, 220, 4);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px Inter, system-ui, sans-serif';
  ctx.fillText('has passed the Adaptive Skill Assessment for', 80, 412);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 44px Inter, system-ui, sans-serif';
  ctx.fillText(String(skillName).slice(0, 38), 80, 474);

  const drawStatBox = (x, label, val) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(x, 530, 260, 108);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 530, 260, 108);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px Inter, system-ui, sans-serif';
    ctx.fillText(label.toUpperCase(), x + 22, 566);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillText(String(val), x + 22, 610);
  };

  drawStatBox(80, 'Assessment Score', `${Math.round(Number(scorePercentage) || 0)}%`);
  drawStatBox(370, 'Proficiency Tier', proficiency || 'Verified');
  drawStatBox(660, 'Issued On', issuedDate);

  ctx.fillStyle = '#64748b';
  ctx.font = '15px Inter, system-ui, sans-serif';
  ctx.fillText(
    portfolioUrl
      ? `Verify online: ${portfolioUrl}`
      : 'Verified via CareerPilot AI Adaptive Assessment Engine',
    80,
    688
  );

  const safeSlug = String(skillName).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `careerpilot-${safeSlug}-certificate.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
