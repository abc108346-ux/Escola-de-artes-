import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  createNewId,
  DEFAULT_SITE_CONTENT,
  sanitizeSiteContent,
  type AdminLogRecord,
  type AdminUserRecord,
  type DeviceMode,
  type FormSubmissionRecord,
  type SiteContent,
  type SiteVersionRecord,
} from '../types/siteContent';

interface SiteContextValue {
  content: SiteContent;
  draftContent: SiteContent;
  hasRemoteMain: boolean;
  hasRemoteDraft: boolean;
  loadingContent: boolean;
  lastPublishedAt: Date | null;
  lastDraftAt: Date | null;
  viewportDevice: DeviceMode;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  refreshContent: () => Promise<void>;
  saveDraft: (nextContent: SiteContent, label?: string) => Promise<void>;
  publishSite: (nextContent: SiteContent, label?: string) => Promise<void>;
  discardDraftToPublished: () => Promise<SiteContent>;
  loadVersions: () => Promise<SiteVersionRecord[]>;
  deleteVersion: (versionId: string) => Promise<void>;
  loadAuditLogs: () => Promise<AdminLogRecord[]>;
  submitPublicForm: (payload: {
    formTitle: string;
    name: string;
    email: string;
    phone: string;
    message: string;
  }) => Promise<void>;
  loadFormSubmissions: () => Promise<FormSubmissionRecord[]>;
  deleteFormSubmission: (submissionId: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  loadAdmins: () => Promise<AdminUserRecord[]>;
  addAdminUser: (uid: string, email: string, name: string) => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function detectViewportDevice(): DeviceMode {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function findSitePayloadRuleMismatch(sanitized: SiteContent): string | null {
  const checks: Array<[string, boolean]> = [
    ['general.logoUrl', sanitized.general.logoUrl.length <= 500],
    ['general.logoAlt', sanitized.general.logoAlt.length <= 120],
    ['general.navCtaText', sanitized.general.navCtaText.length <= 60],
    ['general.navCtaUrl', sanitized.general.navCtaUrl.length <= 500],
    ['general.navLinks', sanitized.general.navLinks.length <= 10],
    ['hero.locationTag', sanitized.hero.locationTag.length <= 80],
    ['hero.titleLine1', sanitized.hero.titleLine1.length <= 80],
    ['hero.titleHighlight', sanitized.hero.titleHighlight.length <= 80],
    ['hero.titleLine2', sanitized.hero.titleLine2.length <= 80],
    ['hero.subtitle', sanitized.hero.subtitle.length <= 400],
    ['hero.pillars', sanitized.hero.pillars.length <= 8],
    ['hero.primaryBtnText', sanitized.hero.primaryBtnText.length <= 60],
    ['hero.primaryBtnUrl', sanitized.hero.primaryBtnUrl.length <= 500],
    ['hero.secondaryBtnText', sanitized.hero.secondaryBtnText.length <= 60],
    ['hero.secondaryBtnUrl', sanitized.hero.secondaryBtnUrl.length <= 500],
    ['escola.headingBefore', sanitized.escola.headingBefore.length <= 140],
    ['escola.headingHighlight', sanitized.escola.headingHighlight.length <= 100],
    ['escola.introPrefix', sanitized.escola.introPrefix.length <= 40],
    ['escola.introBold', sanitized.escola.introBold.length <= 120],
    ['escola.introSuffix', sanitized.escola.introSuffix.length <= 250],
    ['escola.cards', sanitized.escola.cards.length <= 8],
    ['formacoes.sectionTitle', sanitized.formacoes.sectionTitle.length <= 80],
    ['formacoes.items', sanitized.formacoes.items.length <= 12],
    ['projetos.sectionTitle', sanitized.projetos.sectionTitle.length <= 80],
    ['projetos.items', sanitized.projetos.items.length <= 12],
    ['espetaculo.kicker', sanitized.espetaculo.kicker.length <= 60],
    ['espetaculo.titleLine1', sanitized.espetaculo.titleLine1.length <= 80],
    ['espetaculo.titleLine2', sanitized.espetaculo.titleLine2.length <= 80],
    ['espetaculo.subtitle', sanitized.espetaculo.subtitle.length <= 160],
    ['espetaculo.images', sanitized.espetaculo.images.length <= 20],
    ['bastidores.titleLine1', sanitized.bastidores.titleLine1.length <= 80],
    ['bastidores.titleLine2', sanitized.bastidores.titleLine2.length <= 80],
    ['bastidores.subtitle', sanitized.bastidores.subtitle.length <= 300],
    ['bastidores.images', sanitized.bastidores.images.length <= 20],
    ['manifesto.lines', sanitized.manifesto.lines.length <= 6],
    ['manifesto.quote', sanitized.manifesto.quote.length <= 220],
    ['instagram.handle', sanitized.instagram.handle.length <= 80],
    ['instagram.subtitle', sanitized.instagram.subtitle.length <= 160],
    ['instagram.buttonText', sanitized.instagram.buttonText.length <= 60],
    ['instagram.buttonUrl', sanitized.instagram.buttonUrl.length <= 500],
    ['ctaFinal.titleLine1', sanitized.ctaFinal.titleLine1.length <= 80],
    ['ctaFinal.titleLine2', sanitized.ctaFinal.titleLine2.length <= 80],
    ['ctaFinal.primaryBtnText', sanitized.ctaFinal.primaryBtnText.length <= 60],
    ['ctaFinal.primaryBtnUrl', sanitized.ctaFinal.primaryBtnUrl.length <= 500],
    ['ctaFinal.secondaryBtnText', sanitized.ctaFinal.secondaryBtnText.length <= 60],
    ['ctaFinal.secondaryBtnUrl', sanitized.ctaFinal.secondaryBtnUrl.length <= 500],
    ['footer.subtitle', sanitized.footer.subtitle.length <= 160],
    ['footer.instagramHandle', sanitized.footer.instagramHandle.length <= 80],
    ['footer.instagramUrl', sanitized.footer.instagramUrl.length <= 500],
    ['footer.locationText', sanitized.footer.locationText.length <= 160],
    ['footer.creditPrefix', sanitized.footer.creditPrefix.length <= 60],
    ['footer.creditName', sanitized.footer.creditName.length <= 80],
    ['footer.creditUrl', sanitized.footer.creditUrl.length <= 500],
    ['sectionOrder', sanitized.sectionOrder.length <= 30],
    ['sectionBlocks', Object.keys(sanitized.sectionBlocks).length <= 30],
    ['customSections', sanitized.customSections.length <= 20],
    ['styles', Object.keys(sanitized.styles).length <= 200],
  ];
  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  return failed.length > 0 ? failed.join(', ') : null;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [draftContent, setDraftContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loadingContent, setLoadingContent] = useState(true);
  const [hasRemoteMain, setHasRemoteMain] = useState(false);
  const [hasRemoteDraft, setHasRemoteDraft] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState<Date | null>(null);
  const [lastDraftAt, setLastDraftAt] = useState<Date | null>(null);
  const [viewportDevice, setViewportDevice] = useState<DeviceMode>(detectViewportDevice);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    const onResize = () => setViewportDevice(detectViewportDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const refreshContent = useCallback(async () => {
    setLoadingContent(true);
    try {
      const mainSnap = await getDoc(doc(db, 'site_content', 'main'));
      let resolvedMain = DEFAULT_SITE_CONTENT;
      if (mainSnap.exists()) {
        const data = mainSnap.data() as Partial<SiteContent> & {
          createdAt?: Timestamp;
          updatedAt?: Timestamp;
        };
        resolvedMain = sanitizeSiteContent(data);
        setContent(resolvedMain);
        setHasRemoteMain(true);
        setLastPublishedAt(data.updatedAt ? data.updatedAt.toDate() : null);
      } else {
        setContent(DEFAULT_SITE_CONTENT);
        setHasRemoteMain(false);
        setLastPublishedAt(null);
      }

      if (isAdmin) {
        const draftSnap = await getDoc(doc(db, 'site_content', 'draft'));
        if (draftSnap.exists()) {
          const dData = draftSnap.data() as Partial<SiteContent> & {
            createdAt?: Timestamp;
            updatedAt?: Timestamp;
          };
          setDraftContent(sanitizeSiteContent(dData));
          setHasRemoteDraft(true);
          setLastDraftAt(dData.updatedAt ? dData.updatedAt.toDate() : null);
        } else {
          setDraftContent(resolvedMain);
          setHasRemoteDraft(false);
          setLastDraftAt(null);
        }
      } else {
        setDraftContent(resolvedMain);
        setHasRemoteDraft(false);
      }
    } catch (error) {
      console.error('Erro ao carregar conteúdo do site:', error);
    } finally {
      setLoadingContent(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        setCheckingAdmin(false);
        return;
      }

      if (currentUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
        setCheckingAdmin(false);
        return;
      }

      setCheckingAdmin(true);
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch (error) {
        console.error('Erro ao verificar permissão de administrador:', error);
        setIsAdmin(false);
      } finally {
        setCheckingAdmin(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const recordAuditLog = useCallback(async (action: string, summary: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const logId = createNewId('log');
    try {
      await setDoc(doc(db, 'admin_logs', logId), {
        action: action.slice(0, 60),
        summary: summary.slice(0, 240),
        actorUid: currentUser.uid,
        actorEmail: (currentUser.email || '').slice(0, 200),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admin_logs/${logId}`);
    }
  }, []);

  const recordVersionSnapshot = useCallback(
    async (
      snapshot: SiteContent,
      kind: 'draft' | 'published' | 'restore',
      label: string
    ) => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;
      const versionId = createNewId('ver');
      try {
        await setDoc(doc(db, 'site_versions', versionId), {
          label: label.slice(0, 120),
          kind,
          snapshot,
          createdBy: currentUser.uid,
          createdByEmail: (currentUser.email || '').slice(0, 200),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `site_versions/${versionId}`);
      }
    },
    []
  );

  const writeSiteDoc = useCallback(async (docId: 'main' | 'draft', sanitized: SiteContent) => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('Usuário não autenticado.');
    const path = `site_content/${docId}`;
    const docRef = doc(db, 'site_content', docId);

    let existingSnap;
    try {
      existingSnap = await getDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (existingSnap.exists()) {
      const hasCreatedAt = Boolean(existingSnap.data()?.createdAt);
      try {
        await updateDoc(docRef, {
          ...sanitized,
          ...(hasCreatedAt ? {} : { createdAt: serverTimestamp() }),
          updatedBy: currentUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        const mismatch = findSitePayloadRuleMismatch(sanitized);
        const wrapped = mismatch
          ? new Error(`${error instanceof Error ? error.message : String(error)} [RuleMismatch: ${mismatch}]`)
          : error;
        handleFirestoreError(wrapped, OperationType.UPDATE, path);
      }
    } else {
      try {
        await setDoc(docRef, {
          ...sanitized,
          updatedBy: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        const mismatch = findSitePayloadRuleMismatch(sanitized);
        const wrapped = mismatch
          ? new Error(`${error instanceof Error ? error.message : String(error)} [RuleMismatch: ${mismatch}]`)
          : error;
        handleFirestoreError(wrapped, OperationType.CREATE, path);
      }
    }
  }, []);

  const saveDraft = useCallback(
    async (nextContent: SiteContent, label?: string) => {
      const sanitized = sanitizeSiteContent(nextContent);
      await writeSiteDoc('draft', sanitized);
      await recordVersionSnapshot(
        sanitized,
        'draft',
        label || 'Rascunho salvo no editor'
      );
      await recordAuditLog('save_draft', label || 'Salvou rascunho no editor');
      await refreshContent();
    },
    [recordAuditLog, recordVersionSnapshot, refreshContent, writeSiteDoc]
  );

  const publishSite = useCallback(
    async (nextContent: SiteContent, label?: string) => {
      const sanitized = sanitizeSiteContent(nextContent);
      await writeSiteDoc('draft', sanitized);
      await writeSiteDoc('main', sanitized);
      await recordVersionSnapshot(
        sanitized,
        'published',
        label || 'Publicação no site ao vivo'
      );
      await recordAuditLog('publish', label || 'Publicou alterações no site público');
      await refreshContent();
    },
    [recordAuditLog, recordVersionSnapshot, refreshContent, writeSiteDoc]
  );

  const discardDraftToPublished = useCallback(async (): Promise<SiteContent> => {
    const published = sanitizeSiteContent(content);
    if (hasRemoteDraft) {
      await writeSiteDoc('draft', published);
    }
    await recordAuditLog('discard_draft', 'Descartou rascunho voltando para versão publicada');
    await refreshContent();
    return published;
  }, [content, hasRemoteDraft, recordAuditLog, refreshContent, writeSiteDoc]);

  const loadVersions = useCallback(async (): Promise<SiteVersionRecord[]> => {
    try {
      const snap = await getDocs(
        query(collection(db, 'site_versions'), orderBy('createdAt', 'desc'), limit(25))
      );
      return snap.docs.map((d) => {
        const data = d.data() as {
          label?: string;
          kind?: 'draft' | 'published' | 'restore';
          snapshot?: Partial<SiteContent>;
          createdBy?: string;
          createdByEmail?: string;
          createdAt?: Timestamp;
        };
        return {
          id: d.id,
          label: data.label || 'Versão salva',
          kind: data.kind || 'draft',
          snapshot: sanitizeSiteContent(data.snapshot),
          createdBy: data.createdBy || '',
          createdByEmail: data.createdByEmail || '',
          createdAt: data.createdAt ? data.createdAt.toDate() : null,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'site_versions');
    }
  }, []);

  const deleteVersion = useCallback(async (versionId: string) => {
    try {
      await deleteDoc(doc(db, 'site_versions', versionId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `site_versions/${versionId}`);
    }
  }, []);

  const loadAuditLogs = useCallback(async (): Promise<AdminLogRecord[]> => {
    try {
      const snap = await getDocs(
        query(collection(db, 'admin_logs'), orderBy('createdAt', 'desc'), limit(40))
      );
      return snap.docs.map((d) => {
        const data = d.data() as {
          action?: string;
          summary?: string;
          actorUid?: string;
          actorEmail?: string;
          createdAt?: Timestamp;
        };
        return {
          id: d.id,
          action: data.action || 'action',
          summary: data.summary || '',
          actorUid: data.actorUid || '',
          actorEmail: data.actorEmail || '',
          createdAt: data.createdAt ? data.createdAt.toDate() : null,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin_logs');
    }
  }, []);

  const submitPublicForm = useCallback(
    async (payload: {
      formTitle: string;
      name: string;
      email: string;
      phone: string;
      message: string;
    }) => {
      const subId = createNewId('sub');
      try {
        await setDoc(doc(db, 'form_submissions', subId), {
          formTitle: payload.formTitle.trim().slice(0, 120),
          name: payload.name.trim().slice(0, 120),
          email: payload.email.trim().slice(0, 200),
          phone: payload.phone.trim().slice(0, 40),
          message: payload.message.trim().slice(0, 1500),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `form_submissions/${subId}`);
      }
    },
    []
  );

  const loadFormSubmissions = useCallback(async (): Promise<FormSubmissionRecord[]> => {
    try {
      const snap = await getDocs(
        query(collection(db, 'form_submissions'), orderBy('createdAt', 'desc'), limit(50))
      );
      return snap.docs.map((d) => {
        const data = d.data() as {
          formTitle?: string;
          name?: string;
          email?: string;
          phone?: string;
          message?: string;
          createdAt?: Timestamp;
        };
        return {
          id: d.id,
          formTitle: data.formTitle || 'Formulário',
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          message: data.message || '',
          createdAt: data.createdAt ? data.createdAt.toDate() : null,
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'form_submissions');
    }
  }, []);

  const deleteFormSubmission = useCallback(async (submissionId: string) => {
    try {
      await deleteDoc(doc(db, 'form_submissions', submissionId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `form_submissions/${submissionId}`);
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const loadAdmins = useCallback(async (): Promise<AdminUserRecord[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
      return snap.docs.map((d) => d.data() as AdminUserRecord);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admins');
    }
  }, []);

  const addAdminUser = useCallback(
    async (uid: string, email: string, name: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Usuário não autenticado.');
      const cleanUid = uid.trim();
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
        throw new Error('UID inválido. Use apenas letras, números, "_" ou "-".');
      }
      try {
        await setDoc(doc(db, 'admins', cleanUid), {
          uid: cleanUid,
          email: email.trim().slice(0, 200),
          name: name.trim().slice(0, 120),
          addedBy: currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await recordAuditLog('add_admin', `Adicionou administrador ${email.trim()}`);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
      }
    },
    [recordAuditLog]
  );

  const removeAdminUser = useCallback(
    async (uid: string) => {
      const cleanUid = uid.trim();
      try {
        await deleteDoc(doc(db, 'admins', cleanUid));
        await recordAuditLog('remove_admin', `Removeu administrador ${cleanUid}`);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `admins/${cleanUid}`);
      }
    },
    [recordAuditLog]
  );

  return (
    <SiteContext.Provider
      value={{
        content,
        draftContent,
        hasRemoteMain,
        hasRemoteDraft,
        loadingContent,
        lastPublishedAt,
        lastDraftAt,
        viewportDevice,
        authReady,
        user,
        isAdmin,
        checkingAdmin,
        refreshContent,
        saveDraft,
        publishSite,
        discardDraftToPublished,
        loadVersions,
        deleteVersion,
        loadAuditLogs,
        submitPublicForm,
        loadFormSubmissions,
        deleteFormSubmission,
        signInWithGoogle,
        signOutUser,
        loadAdmins,
        addAdminUser,
        removeAdminUser,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteProvider');
  }
  return ctx;
}
