import { apiJson, E2E_PASSWORD, type TwoMemberSharedSeed } from './api';

type UserProfile = {
  id: string;
  email: string;
  displayName: string;
  personalSpaceId: string;
};

export type PortfolioDemoSeed = TwoMemberSharedSeed & {
  year: number;
  month: number;
};

async function createPersonalWallet(
  cookie: string,
  personalSpaceId: string,
  name: string,
): Promise<string> {
  const { data } = await apiJson<{ id: string }>(`/spaces/${personalSpaceId}/accounts`, {
    method: 'POST',
    cookie,
    body: JSON.stringify({ name, currency: 'EUR' }),
  });
  return data.id;
}

/** Demo data with Spanish copy suitable for portfolio screenshots. */
export async function seedPortfolioDemo(): Promise<PortfolioDemoSeed> {
  const suffix = `${Date.now().toString(36)}`;
  const ownerEmail = `portfolio-ana-${suffix}@demo.wealthspace.test`;
  const memberEmail = `portfolio-carlos-${suffix}@demo.wealthspace.test`;
  const ownerName = 'Ana';
  const memberName = 'Carlos';

  const { data: owner } = await apiJson<UserProfile>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: ownerEmail,
      password: E2E_PASSWORD,
      displayName: ownerName,
      timezone: 'Europe/Madrid',
    }),
  });

  const { data: member } = await apiJson<UserProfile>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: memberEmail,
      password: E2E_PASSWORD,
      displayName: memberName,
      timezone: 'Europe/Madrid',
    }),
  });

  const { cookie: ownerCookie } = await apiJson<UserProfile>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ownerEmail, password: E2E_PASSWORD }),
  });

  const { data: space } = await apiJson<{ id: string }>('/spaces', {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({
      name: 'Piso compartido',
      displayCurrency: 'EUR',
    }),
  });

  await apiJson('/spaces/' + space.id + '/invitations', {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({ email: memberEmail, role: 'MEMBER' }),
  });

  const { cookie: memberCookie } = await apiJson<UserProfile>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: memberEmail, password: E2E_PASSWORD }),
  });

  const { data: invitations } = await apiJson<{ id: string; spaceId: string; status: string }[]>(
    '/invitations',
    { cookie: memberCookie },
  );

  const invitation = invitations.find(
    (row) => row.spaceId === space.id && row.status === 'PENDING',
  );
  if (!invitation) {
    throw new Error('Expected pending invitation for portfolio member');
  }

  await apiJson(`/invitations/${invitation.id}/accept`, {
    method: 'POST',
    cookie: memberCookie,
  });

  const ownerPersonalAccountId = await createPersonalWallet(
    ownerCookie,
    owner.personalSpaceId,
    'Cuenta principal',
  );
  const memberPersonalAccountId = await createPersonalWallet(
    memberCookie,
    member.personalSpaceId,
    'Cuenta principal',
  );

  await apiJson(
    `/spaces/${owner.personalSpaceId}/accounts/${ownerPersonalAccountId}/opening-balance`,
    {
      method: 'POST',
      cookie: ownerCookie,
      body: JSON.stringify({ amount: '1200.00' }),
    },
  );

  const { data: members } = await apiJson<{ userId: string }[]>(
    `/spaces/${space.id}/members`,
    { cookie: ownerCookie },
  );

  await apiJson(`/spaces/${space.id}/shared-expenses`, {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({
      description: 'Cena del viernes',
      totalAmount: '120.00',
      currency: 'EUR',
      payment: {
        source: 'MEMBER',
        paidByUserId: owner.id,
        personalAccountId: ownerPersonalAccountId,
      },
      split: {
        mode: 'EQUAL',
        participantUserIds: members.map((row) => row.userId),
      },
    }),
  });

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const periodStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const periodEnd = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  await apiJson(`/spaces/${owner.personalSpaceId}/budgets`, {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({
      name: 'Comida del mes',
      amount: '250.00',
      currency: 'EUR',
      periodStart,
      periodEnd,
    }),
  });

  await apiJson(`/spaces/${owner.personalSpaceId}/transactions/expense`, {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({
      accountId: ownerPersonalAccountId,
      amount: '45.50',
      description: 'Supermercado',
      occurredAt: new Date().toISOString(),
    }),
  });

  return {
    spaceId: space.id,
    owner: {
      id: owner.id,
      email: ownerEmail,
      password: E2E_PASSWORD,
      displayName: ownerName,
      personalSpaceId: owner.personalSpaceId,
      personalAccountId: ownerPersonalAccountId,
    },
    member: {
      id: member.id,
      email: memberEmail,
      password: E2E_PASSWORD,
      displayName: memberName,
      personalSpaceId: member.personalSpaceId,
      personalAccountId: memberPersonalAccountId,
    },
    year,
    month,
  };
}