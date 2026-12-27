import type { Session } from "@supabase/supabase-js";
import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";

interface IAuthContext {
  session: Session | null;
  playerName: string | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  startJourney: (name: string) => Promise<string | null>;
  changeName: (name: string) => Promise<string | null>;
}

export const AuthContext = createContext<IAuthContext>({
  session: null,
  playerName: null,
  loading: true,
  error: null,
  retry: () => {},
  startJourney: async () => null,
  changeName: async () => null,
});

const CONNECTION_ERROR = "The cauldron can't reach the coven. Check your connection.";

const getErrorText = (code: string, message: string) => {
  return code === "23505" ? "That name is already taken. Try another one." : message;
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);
  const userId = session?.user.id;
  const activeId = useRef<string | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      const nextId = nextSession?.user.id;
      if (activeId.current !== nextId) {
        if (activeId.current && nextId) setLoading(true);
        setPlayerName(null);
        setError(null);
        activeId.current = nextId;
      }
      setSession(nextSession);
      if (event === "SIGNED_OUT") setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (playerName !== null) return;

    let cancel = false;
    const isCurrentPlayer = () => !cancel && activeId.current === userId;
    const loadPlayer = async () => {
      try {
        if (!userId) {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (isCurrentPlayer() && data.session) {
            activeId.current = data.session.user.id;
            setSession(data.session);
          }
          return;
        }

        const { data, error } = await supabase
          .from("players")
          .select("display_name")
          .eq("id", userId)
          .maybeSingle();
        if (error) throw error;
        if (isCurrentPlayer() && data) setPlayerName(data.display_name);
      } catch {
        if (isCurrentPlayer()) setError(CONNECTION_ERROR);
      } finally {
        if (isCurrentPlayer()) setLoading(false);
      }
    };
    loadPlayer();

    return () => {
      cancel = true;
    };
  }, [userId, playerName, trigger]);

  const retry = () => {
    setError(null);
    setLoading(true);
    setTrigger((value) => value + 1);
  };

  const startJourney = async (name: string) => {
    if (!name) return "Please type a name first.";

    let id = userId;
    if (!id) {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) return error.message;
      id = data.user?.id;
    }
    if (!id || id !== activeId.current) return CONNECTION_ERROR;

    const { error } = await supabase.from("players").insert({ id, display_name: name });
    if (error) return getErrorText(error.code, error.message);
    if (id === activeId.current) {
      setError(null);
      setPlayerName(name);
    }
    return null;
  };

  const changeName = async (name: string) => {
    if (!name) return "Please type a name first.";
    if (!userId) return "You are not logged in.";

    const { error } = await supabase.from("players").update({ display_name: name }).eq("id", userId);
    if (error) return getErrorText(error.code, error.message);
    if (userId === activeId.current) setPlayerName(name);
    return null;
  };

  return (
    <AuthContext.Provider value={{ session, playerName, loading, error, retry, startJourney, changeName }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
