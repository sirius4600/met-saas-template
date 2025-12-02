"use client";

import ChannelService from "@/lib/channel-talk";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function useChannelTalk() {
  const supabase = createClient();

  useEffect(() => {
    if (!window.ChannelIO) {
      ChannelService.loadScript();
    }

    const bootChannelTalk = (claims?: any) => {
      const commonConfig = {
        pluginKey: process.env.NEXT_PUBLIC_CHANNEL_TALK_KEY!,
        customLauncherSelector: ".contact-button",
      };

      const memberId = claims?.sub || claims?.id;

      if (memberId) {
        return ChannelService.boot({
          ...commonConfig,
          memberId,
          profile: {
            name: claims?.user_metadata?.name,
            email: claims?.email,
          },
        });
      }

      return ChannelService.boot(commonConfig);
    };

    const initializeChannelTalk = async () => {
      const { data } = await supabase.auth.getClaims();
      bootChannelTalk(data?.claims);
    };

    initializeChannelTalk();

    // Auth 상태 변경 감지
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event) => {
        if (event === "SIGNED_IN") {
          // 로그인 시
          const { data } = await supabase.auth.getClaims();
          bootChannelTalk(data?.claims);
        } else if (event === "SIGNED_OUT") {
          // 로그아웃 시
          ChannelService.shutdown();
          bootChannelTalk();
        }
      }
    );

    // 컴포넌트 언마운트 시 정리
    return () => {
      authListener.subscription.unsubscribe();
      ChannelService.shutdown();
    };
  }, []);
}
