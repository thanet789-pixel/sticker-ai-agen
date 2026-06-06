import { firestore } from './firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  addDoc,
  writeBatch,
} from 'firebase/firestore';

function generateUUID(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export const db = {
  async $transaction(callback: (tx: any) => Promise<any>) {
    return await callback(db);
  },

  user: {
    async findUnique({ where: filter }: any) {
      try {
        if (filter.id) {
          const docRef = doc(firestore, 'users', filter.id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() };
        }
        if (filter.email) {
          const q = query(collection(firestore, 'users'), where('email', '==', filter.email));
          const querySnap = await getDocs(q);
          if (!querySnap.empty) {
            const firstDoc = querySnap.docs[0];
            return { id: firstDoc.id, ...firstDoc.data() };
          }
        }
      } catch (e) {
        console.error('Firestore user lookup error:', e);
      }
      return null;
    },

    async create({ data }: any) {
      const id = data.id || generateUUID();
      const userDoc = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      delete userDoc.id;
      
      const docRef = doc(firestore, 'users', id);
      await setDoc(docRef, userDoc);
      return { id, ...userDoc };
    },

    async update({ where: filter, data }: any) {
      const docRef = doc(firestore, 'users', filter.id);
      const updates = { ...data };
      if (data.credits?.decrement !== undefined) {
        const docSnap = await getDoc(docRef);
        const currentCredits = (docSnap.data()?.credits as number) || 0;
        updates.credits = currentCredits - data.credits.decrement;
      }
      if (data.credits?.increment !== undefined) {
        const docSnap = await getDoc(docRef);
        const currentCredits = (docSnap.data()?.credits as number) || 0;
        updates.credits = currentCredits + data.credits.increment;
      }

      await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });

      const updatedSnap = await getDoc(docRef);
      return { id: filter.id, ...updatedSnap.data() };
    },

    async count() {
      const querySnap = await getDocs(collection(firestore, 'users'));
      return querySnap.size;
    },

    async aggregate({ _sum }: any) {
      const querySnap = await getDocs(collection(firestore, 'users'));
      let sum = 0;
      querySnap.forEach((doc) => {
        sum += (doc.data().credits as number) || 0;
      });
      return { _sum: { credits: sum } };
    },
  },

  project: {
    async findUnique({ where: filter, include }: any) {
      try {
        const docRef = doc(firestore, 'projects', filter.id);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) return null;

        const projectData = { id: docSnap.id, ...docSnap.data() };

        let stickers: any[] = [];
        let exports: any[] = [];

        if (include?.stickers) {
          const q = query(
            collection(firestore, 'stickers'),
            where('projectId', '==', filter.id)
          );
          const snap = await getDocs(q);
          stickers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          
          // Sort stickers by creation date if needed
          stickers.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        }

        if (include?.exports) {
          const q = query(
            collection(firestore, 'exports'),
            where('projectId', '==', filter.id)
          );
          const snap = await getDocs(q);
          exports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        }

        return {
          ...projectData,
          stickers,
          exports,
        };
      } catch (e) {
        console.error('Firestore project lookup error:', e);
        return null;
      }
    },

    async findMany({ where: filter }: any) {
      try {
        const q = query(
          collection(firestore, 'projects'),
          where('userId', '==', filter.userId)
        );
        const snap = await getDocs(q);
        const projects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        
        const projectsWithStickers = await Promise.all(
          projects.map(async (project: any) => {
            const sq = query(collection(firestore, 'stickers'), where('projectId', '==', project.id));
            const sSnap = await getDocs(sq);
            return {
              ...project,
              stickers: sSnap.docs.map(d => ({ id: d.id, status: d.data().status })),
              exports: [],
            };
          })
        );

        return projectsWithStickers;
      } catch (e) {
        console.error('Firestore projects fetch error:', e);
        return [];
      }
    },

    async create({ data }: any) {
      const id = generateUUID();
      const projectDoc = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const docRef = doc(firestore, 'projects', id);
      await setDoc(docRef, projectDoc);
      return { id, ...projectDoc };
    },

    async update({ where: filter, data }: any) {
      const docRef = doc(firestore, 'projects', filter.id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
      
      const updatedSnap = await getDoc(docRef);
      return { id: filter.id, ...updatedSnap.data() };
    },

    async count() {
      const querySnap = await getDocs(collection(firestore, 'projects'));
      return querySnap.size;
    },
  },

  sticker: {
    async findUnique({ where: filter, include }: any) {
      try {
        const docRef = doc(firestore, 'stickers', filter.id);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) return null;

        const stickerData: any = { id: docSnap.id, ...docSnap.data() };

        if (include?.project) {
          const projectDoc = await db.project.findUnique({
            where: { id: stickerData.projectId },
            include: include.project.include,
          });
          stickerData.project = projectDoc;
        }

        return stickerData;
      } catch (e) {
        console.error('Firestore sticker lookup error:', e);
        return null;
      }
    },

    async createMany({ data }: any) {
      const batch = writeBatch(firestore);
      const createdItems = data.map((item: any) => {
        const id = generateUUID();
        const docRef = doc(firestore, 'stickers', id);
        const docData = {
          ...item,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        batch.set(docRef, docData);
        return { id, ...docData };
      });
      await batch.commit();
      return createdItems;
    },

    async update({ where: filter, data }: any) {
      const docRef = doc(firestore, 'stickers', filter.id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
      const updatedSnap = await getDoc(docRef);
      return { id: filter.id, ...updatedSnap.data() };
    },

    async count({ where: filter }: any = {}) {
      const querySnap = await getDocs(collection(firestore, 'stickers'));
      if (filter?.status) {
        let count = 0;
        querySnap.forEach((doc) => {
          if (doc.data().status === filter.status) count++;
        });
        return count;
      }
      return querySnap.size;
    },
  },

  subscription: {
    async findUnique({ where: filter }: any) {
      try {
        if (filter.userId) {
          const q = query(
            collection(firestore, 'subscriptions'),
            where('userId', '==', filter.userId)
          );
          const snap = await getDocs(q);
          if (!snap.empty) {
            const firstDoc = snap.docs[0];
            return { id: firstDoc.id, ...firstDoc.data() };
          }
        }
      } catch (e) {
        console.error('Firestore subscription lookup error:', e);
      }
      return null;
    },

    async upsert({ where: filter, update: updateData, create: createData }: any) {
      const q = query(
        collection(firestore, 'subscriptions'),
        where('userId', '==', filter.userId)
      );
      const snap = await getDocs(q);

      if (!snap.empty) {
        const firstDoc = snap.docs[0];
        const docRef = doc(firestore, 'subscriptions', firstDoc.id);
        await updateDoc(docRef, {
          ...updateData,
          updatedAt: new Date().toISOString(),
        });
        return { id: firstDoc.id, userId: filter.userId, ...updateData };
      } else {
        const id = generateUUID();
        const docRef = doc(firestore, 'subscriptions', id);
        const docData = {
          ...createData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(docRef, docData);
        return { id, ...docData };
      }
    },
  },

  transaction: {
    async create({ data }: any) {
      const id = generateUUID();
      const transactionDoc = {
        ...data,
        createdAt: new Date().toISOString(),
      };
      const docRef = doc(firestore, 'transactions', id);
      await setDoc(docRef, transactionDoc);
      return { id, ...transactionDoc };
    },
  },

  export: {
    async findFirst({ where: filter }: any) {
      const q = query(
        collection(firestore, 'exports'),
        where('projectId', '==', filter.projectId)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const firstDoc = snap.docs[0];
        return { id: firstDoc.id, ...firstDoc.data() };
      }
      return null;
    },

    async create({ data }: any) {
      const id = generateUUID();
      const exportDoc = {
        ...data,
        createdAt: new Date().toISOString(),
      };
      const docRef = doc(firestore, 'exports', id);
      await setDoc(docRef, exportDoc);
      return { id, ...exportDoc };
    },

    async update({ where: filter, data }: any) {
      const docRef = doc(firestore, 'exports', filter.id);
      await updateDoc(docRef, data);
      const updatedSnap = await getDoc(docRef);
      return { id: filter.id, ...updatedSnap.data() };
    },
  },

  log: {
    async create({ data }: any) {
      const id = generateUUID();
      const logDoc = {
        ...data,
        createdAt: new Date().toISOString(),
      };
      const docRef = doc(firestore, 'logs', id);
      await setDoc(docRef, logDoc);
      return { id, ...logDoc };
    },

    async findMany({ take }: any = {}) {
      try {
        const q = query(collection(firestore, 'logs'));
        const snap = await getDocs(q);
        const logs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        logs.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const slicedLogs = take ? logs.slice(0, take) : logs;

        const logsWithUser = await Promise.all(
          slicedLogs.map(async (log: any) => {
            if (log.userId) {
              const uDoc: any = await db.user.findUnique({ where: { id: log.userId } });
              return { ...log, user: uDoc ? { email: uDoc.email } : null };
            }
            return { ...log, user: null };
          })
        );

        return logsWithUser;
      } catch (e) {
        console.error('Firestore logs fetch error:', e);
        return [];
      }
    },
  },
};
