import { useState } from 'react'
import { AVATARS, MASCOT } from '../lib/ui.js'

export default function ProfileModal({ profile, onSave, onClose }) {
  const [name, setName] = useState(profile?.name || '')
  const [avatar, setAvatar] = useState(profile?.avatar || AVATARS[0])

  const save = (e) => {
    e.preventDefault()
    onSave({ name: name.trim() || 'bạn nhỏ', avatar })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal pop-in" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <div className="modal-mascot">{MASCOT}</div>
        <h2>{profile ? 'Sửa thông tin' : 'Xin chào! Em tên là gì?'}</h2>
        <input
          className="name-input"
          value={name}
          maxLength={20}
          placeholder="Nhập tên của em"
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <div className="avatar-label">Chọn bạn đồng hành:</div>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button type="button" key={a} className={`avatar-opt ${a === avatar ? 'on' : ''}`} onClick={() => setAvatar(a)}>
              {a}
            </button>
          ))}
        </div>
        <button className="btn primary big full" type="submit">
          {profile ? 'Lưu lại' : 'Bắt đầu học thôi! 🚀'}
        </button>
      </form>
    </div>
  )
}
