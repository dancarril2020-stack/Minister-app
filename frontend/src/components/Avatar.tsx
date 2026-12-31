// Round photo of a person or family, or their initials when there is no photo.
import { getInitials } from '../utils/people';

interface AvatarProps {
  name: string;
  photoUrl?: string;
  /** Size, border and color classes. */
  className?: string;
}

export function Avatar({ name, photoUrl, className = 'w-12 h-12 text-sm bg-[#EAE9E0] text-[#002B49]' }: AvatarProps) {
  const shape = `rounded-full shrink-0 ${className}`;
  if (photoUrl) return <img src={photoUrl} alt={name} className={`object-cover ${shape}`} />;
  return <div className={`flex items-center justify-center font-bold ${shape}`}>{getInitials(name)}</div>;
}
