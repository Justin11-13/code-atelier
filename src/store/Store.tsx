import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  emptyData,
  mergeData,
  validateData,
  type LearningData,
  type LessonRecord,
  type ProjectRecord,
  type PracticeRecord,
} from "./data";
interface Store {
  data: LearningData;
  ready: boolean;
  error: string;
  saveStatus: "loading" | "saving" | "saved" | "error";
  lesson: (id: string, patch: Partial<LessonRecord>) => void;
  project: (id: string, patch: Partial<ProjectRecord>) => void;
  practice: (id: string, patch: Partial<PracticeRecord>) => void;
  importData: (data: LearningData) => void;
}
const Context = createContext<Store | null>(null);
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("code-atelier", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("learning");
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("数据库升级被其他页面阻挡，请关闭旧页面后刷新。"));
    request.onsuccess = () => resolve(request.result);
  });
}
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LearningData>(emptyData);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState<Store["saveStatus"]>("loading");
  const writeGeneration = useRef(0);
  const db = useRef<IDBDatabase | null>(null);
  useEffect(() => {
    let alive = true;
    openDatabase()
      .then((database) => {
        if (!alive) {
          database.close();
          return;
        }
        db.current = database;
        database.onversionchange = () => {
          database.close();
          db.current = null;
          setSaveStatus("error");
          setError("学习数据库版本已变化，请导出当前记录并刷新。");
        };
        const read = database
          .transaction("learning")
          .objectStore("learning")
          .get("state");
        read.onsuccess = () => {
          if (!alive) return;
          try {
            if (read.result !== undefined) setData(validateData(read.result));
          } catch (e) {
            setSaveStatus("error");
            setError(
              `原记录读取失败，当前只在内存中工作；不会覆盖原记录。${String(e)}`,
            );
            db.current = null;
          }
          setReady(true);
        };
        read.onerror = () => {
          if (alive) {
            setSaveStatus("error");
            setError(
              "无法读取学习记录，当前更改仅保存在内存，请使用导出备份。",
            );
            db.current = null;
            setReady(true);
          }
        };
      })
      .catch((e) => {
        if (alive) {
          setSaveStatus("error");
          setError(`本地存储不可用，请导出备份。${String(e)}`);
          setReady(true);
        }
      });
    return () => {
      alive = false;
      db.current?.close();
    };
  }, []);
  useEffect(() => {
    if (!ready || !db.current) return;
    try {
      const tx = db.current.transaction("learning", "readwrite");
      const generation = writeGeneration.current;
      tx.objectStore("learning").put(data, "state");
      tx.oncomplete = () => {
        if (generation === writeGeneration.current) setSaveStatus("saved");
      };
      tx.onerror = () => {
        setSaveStatus("error");
        setError("保存失败，可能是浏览器存储空间不足。请导出当前记录。");
      };
      tx.onabort = () => {
        setSaveStatus("error");
        setError("保存事务中断，请导出当前记录。");
      };
    } catch (e) {
      setSaveStatus("error");
      setError(`保存失败，请导出当前记录。${String(e)}`);
    }
  }, [data, ready]);
  const store: Store = {
    data,
    ready,
    error,
    saveStatus,
    lesson: (id, patch) => {
      writeGeneration.current++;
      setSaveStatus(db.current ? "saving" : "error");
      setData((old) => ({
        ...old,
        lessons: {
          ...old.lessons,
          [id]: { ...old.lessons[id], ...patch, updatedAt: Date.now() },
        },
      }));
    },
    project: (id, patch) => {
      writeGeneration.current++;
      setSaveStatus(db.current ? "saving" : "error");
      setData((old) => ({
        ...old,
        projects: {
          ...old.projects,
          [id]: {
            ...(old.projects[id] ?? { steps: [], complete: false, drafts: {} }),
            ...patch,
            updatedAt: Date.now(),
          },
        },
      }));
    },
    importData: (incoming) => {
      const validated = validateData(incoming);
      writeGeneration.current++;
      setSaveStatus(db.current ? "saving" : "error");
      setData((old) => mergeData(old, validated));
    },
    practice: (id, patch) => {
      writeGeneration.current++;
      setSaveStatus(db.current ? "saving" : "error");
      setData((old) => ({
        ...old,
        practice: {
          ...old.practice,
          [id]: {
            answer: "",
            checked: [],
            ...old.practice?.[id],
            ...patch,
            updatedAt: Date.now(),
          },
        },
      }));
    },
  };
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing learning store");
  return value;
}
