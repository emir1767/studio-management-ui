// Üye listesini, aramayı ve üye ekleme veya düzenleme ekranını yönetir.
import { useCallback, useState } from 'react';
import { createMember, getMemberById, getMembers, updateMember } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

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

// Ad içinde veya tam üye numarasında arar; yüklenmiş listeyi kullanır, istek göndermez.
function filterMembers(members, query) {
  const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
  return members.filter(
    (member) => member.name.toLocaleLowerCase('tr-TR').includes(term) || String(member.id) === term,
  );
}

// Kayıttan sonra liste yenilenince kaydedilen satırı görünür alana getirir.
const showRow = (row) => row?.scrollIntoView({ block: 'center' });

function MemberRow({ member, saved, onEdit }) {
  return (
    <tr ref={saved ? showRow : undefined} className={saved ? 'is-saved' : ''}>
      <td className="member-name">
        <Avatar name={member.name} />
        {member.name}
        {saved && <span className="badge paid">Kaydedildi</span>}
      </td>
      <td className="member-number">{member.id}</td>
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
  const visible = members.data && filterMembers(members.data, query);

  function openForm(member) {
    setEditing(member);
    setSaved(null);
  }
  function onSaved(member) {
    setEditing(null);
    // Yeni adı aramaya uymasa bile kaydedilen üye listede görünsün.
    if (!filterMembers([member], query).length) setQuery('');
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
              placeholder="Ad veya üye no ile ara"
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
                    <th>Üye</th>
                    <th>Üye no</th>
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
                        saved={saved?.id === member.id}
                        onEdit={() => openForm(member)}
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
    </>
  );
}
