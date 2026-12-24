// Üye listesini, aramayı, üye ekleme, düzenleme, silme ve pasife alma işlemlerini yönetir.
import { useCallback, useState } from 'react';
import {
  createMember,
  deleteMember,
  getMemberById,
  getMembers,
  updateMember,
  updateMemberStatus,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

function MemberEditor({ id, onSaved, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name }}
      fields={[{ ...nameField, autoFocus: true }]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values.name) : createMember(values.name));
        onSaved(saved);
      }}
    />
  );
  return id ? <Resource resource={member}>{form}</Resource> : form({ name: '' });
}

// Ad içinde veya listede görünen tam numarada arar; yüklenmiş listeyi kullanır, istek göndermez.
function filterMembers(members, query, orderOf) {
  const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
  return members.filter(
    (member) =>
      member.name.toLocaleLowerCase('tr-TR').includes(term) || String(orderOf?.get(member.id)) === term,
  );
}

// Kayıttan sonra liste yenilenince kaydedilen satırı görünür alana getirir.
const showRow = (row) => row?.scrollIntoView({ block: 'center' });

function MemberRow({ member, order, saved, onEdit, onDelete, onDeactivate, onActivate }) {
  return (
    <tr ref={saved ? showRow : undefined} className={`${saved ? 'is-saved' : ''} ${member.isActive === false ? 'is-passive' : ''}`}>
      <td className="member-order">{order}</td>
      <td className="member-name">
        <Avatar name={member.name} />
        {member.name}
        {member.isActive === false && <span className="badge unrecorded">Pasif</span>}
        {saved && <span className="badge paid">Kaydedildi</span>}
      </td>
      <td className="member-actions">
        <button
          type="button"
          className="text-button"
          onClick={onEdit}
          aria-label={`${member.name} bilgilerini düzenle`}
        >
          Düzenle
        </button>
        <a
          className="text-button"
          href={`#registrations/${member.id}`}
          aria-label={`${member.name} ders kayıtları`}
        >
          Ders kayıtları
        </a>
        <a
          className="text-button"
          href={`#dues/${member.id}`}
          aria-label={`${member.name} aidatları`}
        >
          Aidatlar
        </a>
        {member.isActive === false ? (
          <button type="button" className="text-button" onClick={onActivate} aria-label={`${member.name} üyeliğini yeniden aktif et`}>
            Aktif et
          </button>
        ) : (
          <>
            <button type="button" className="text-button" onClick={onDeactivate} aria-label={`${member.name} üyesini pasife al`}>
              Pasife al
            </button>
            <button type="button" className="text-button delete" onClick={onDelete} aria-label={`${member.name} üyesini sil`}>
              Sil
            </button>
          </>
        )}
      </td>
    </tr>
  );
}

export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [saved, setSaved] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState(null);
  // Listede görünen numara, API'den gelen güncel listedeki yerdir: üye silinince liste yenilenir ve
  // numaralar boşluk kalmadan kayar. Veritabanı kimliği (member.id) ekranda gösterilmez; aidat ve
  // ders kayıtları ona bağlı olduğu için değişmez, istekler ve #dues/{id} adresleri onu kullanır.
  const orderOf = new Map(members.data?.map((member, index) => [member.id, index + 1]));
  const visible = members.data && filterMembers(members.data, query, orderOf);

  function openForm(member) {
    setEditing(member);
    setSaved(null);
    setNotice(null);
  }
  // Silme veya pasife alma bitince pencere kapanır ve liste API'den yeniden alınır.
  function finish(message) {
    setRemoving(null);
    setSaved(null);
    setNotice(message);
    members.reload();
  }
  function onSaved(member) {
    setEditing(null);
    // Yeni adı aramaya uymasa bile kaydedilen üye listede görünsün.
    if (!filterMembers([member], query, orderOf).length) setQuery('');
    setSaved(member);
    // Kayıt başarılı olunca listeyi API'den yeniden alırız.
    members.reload();
  }

  return (
    <>
      <PageHeading
        page="members"
        title="Üyeler"
        description="Üyeleri bulun, düzenleyin ve yeni üye kaydedin."
      >
        <button className="button secondary" onClick={members.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            openForm({});
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Icon name="plus" size={18} />
          Yeni üye
        </button>
      </PageHeading>
      {saved && (
        <p className="success" role="status">
          {saved.name} kaydedildi.
        </p>
      )}
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {editing && !editing.id && (
        <section className="panel form-panel">
          <h2>Yeni üye</h2>
          <MemberEditor key="new" onCancel={() => setEditing(null)} onSaved={onSaved} />
        </section>
      )}
      <section className="panel" aria-label="Üye listesi">
        <div className="member-bar">
          <label className="field member-search">
            <span className="sr-only">Üye ara</span>
            <Icon name="search" size={18} />
            <input
              type="search"
              placeholder="Ad veya no ile ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {query && (
            <button type="button" className="button secondary" onClick={() => setQuery('')}>
              Aramayı temizle
            </button>
          )}
          <p className="member-count" aria-live="polite">
            {visible &&
              (query.trim()
                ? `${members.data.length} üyeden ${visible.length} sonuç`
                : `${members.data.length} üye`)}
          </p>
        </div>
        <Resource
          resource={members}
          empty="Henüz üye bulunmuyor. Yeni üye butonuyla ilk kaydı oluşturabilirsiniz."
        >
          {() =>
            visible.length ? (
              <table className="member-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Üye</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((member) =>
                    // Düzenleme formu, üyenin kendi satırında açılır.
                    editing?.id === member.id ? (
                      <tr key={member.id} className="member-editing">
                        <td colSpan={3}>
                          <MemberEditor
                            id={member.id}
                            onCancel={() => setEditing(null)}
                            onSaved={onSaved}
                          />
                        </td>
                      </tr>
                    ) : (
                      <MemberRow
                        key={member.id}
                        member={member}
                        order={orderOf.get(member.id)}
                        saved={saved?.id === member.id}
                        onEdit={() => openForm(member)}
                        onDelete={() => setRemoving(member)}
                        onDeactivate={async () => {
                          await updateMemberStatus(member.id, false);
                          finish(`${member.name} pasife alındı; kaydı ve ödeme geçmişi korundu.`);
                        }}
                        onActivate={async () => {
                          await updateMemberStatus(member.id, true);
                          finish(`${member.name} yeniden aktif.`);
                        }}
                      />
                    ),
                  )}
                </tbody>
              </table>
            ) : (
              <div className="feedback empty" role="status">
                <strong>“{query.trim()}” için üye bulunamadı</strong>
                <p>Adın bir bölümünü ya da üye numarasının tamamını yazın.</p>
              </div>
            )
          }
        </Resource>
      </section>
      {removing && (
        <ConfirmDialog
          title={`${removing.name} silinsin mi?`}
          confirmLabel="Üyeyi sil"
          onClose={() => setRemoving(null)}
          // Pasife al her zaman seçilebilir; ödenmiş aidatı olan üyeyi API 409 ile reddeder ve bu yol öne çıkar.
          alternative={{
            label: 'Pasife al',
            run: async () => {
              await updateMemberStatus(removing.id, false);
              finish(`${removing.name} pasife alındı; ödeme geçmişi korundu.`);
            },
          }}
          onConfirm={async () => {
            // Yalnızca seçilen numaradaki üye silinir; aynı adlı başka üye etkilenmez.
            await deleteMember(removing.id);
            finish(`${removing.name} silindi; numaralar yeniden sıralandı.`);
          }}
        >
          <p>
            Listedeki no <strong>{orderOf.get(removing.id)}</strong>. Silinirse üyenin ders kayıtları ve henüz ödenmemiş aidatları da
            silinir. Bu işlem geri alınamaz.
          </p>
          <p>
            <strong>Ödenmiş aidatı olan üye silinmez</strong>; tahsilat geçmişi korunur. Üyeyi silmek yerine
            <strong> Pasife al</strong> ile kaydını saklayabilirsiniz.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
