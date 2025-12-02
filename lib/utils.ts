import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, differenceInDays } from "date-fns";
import { ko } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// This check can be removed, it is just for tutorial purposes
export const hasEnvVars =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * 상대적 시간 표기 함수
 * 일주일 이내: "방금 전", "3분 전", "2시간 전", "3일 전" 등
 * 일주일 이후: 정확한 날짜 표시
 */
export function formatRelativeTime(
  dateString: string,
  showFullDateAfterWeek = true
): string {
  const date = new Date(dateString);
  const daysDiff = differenceInDays(new Date(), date);

  // 일주일(7일) 이내인 경우 상대적 시간 표기
  if (daysDiff < 7) {
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: ko,
    });
  }

  // 일주일 이후인 경우 정확한 날짜 표시 (showFullDateAfterWeek가 true인 경우만)
  if (showFullDateAfterWeek) {
    return format(date, "yyyy년 M월 d일", { locale: ko });
  }

  // showFullDateAfterWeek가 false인 경우에도 상대적 시간 표기 유지
  return formatDistanceToNow(date, {
    addSuffix: true,
    locale: ko,
  });
}

/**
 * 댓글용 상대적 시간 표기 함수
 * 일주일 이내: 상대적 시간 표기
 * 일주일 이후: 정확한 날짜와 시간 표시
 */
export function formatCommentTime(dateString: string): string {
  const date = new Date(dateString);
  const daysDiff = differenceInDays(new Date(), date);

  // 일주일 이내인 경우 상대적 시간 표기
  if (daysDiff < 7) {
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: ko,
    });
  }

  // 일주일 이후인 경우 정확한 날짜와 시간 표시
  return format(date, "yyyy.MM.dd HH:mm");
}
