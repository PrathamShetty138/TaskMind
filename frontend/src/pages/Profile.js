import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, Mail, Phone, MapPin, Briefcase, Building, Globe,
  Calendar, Edit3, Save, X, Camera, Linkedin, Twitter, Github
} from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Field = ({ label, icon: Icon, children }) => (
  <div className="form-group">
    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      {Icon && <Icon size={12} />} {label}
    </label>
    {children}
  </div>
);

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const [form, setForm] = useState({
    name: '', bio: '', jobTitle: '', company: '', location: '',
    timezone: 'UTC', phone: '', website: '',
    socialLinks: { linkedin: '', twitter: '', github: '' }
  });

  useEffect(() => {
    if (user) {
      setForm({
        name:    user.name   || '',
        bio:     user.profile?.bio       || '',
        jobTitle: user.profile?.jobTitle  || '',
        company:  user.profile?.company   || '',
        location: user.profile?.location  || '',
        timezone: user.profile?.timezone  || 'UTC',
        phone:    user.profile?.phone     || '',
        website:  user.profile?.website   || '',
        socialLinks: {
          linkedin: user.profile?.socialLinks?.linkedin || '',
          twitter:  user.profile?.socialLinks?.twitter  || '',
          github:   user.profile?.socialLinks?.github   || '',
        }
      });
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put('/api/auth/profile', {
        name: form.name,
        profile: {
          bio: form.bio, jobTitle: form.jobTitle, company: form.company,
          location: form.location, timezone: form.timezone,
          phone: form.phone, website: form.website, socialLinks: form.socialLinks
        }
      }, { headers: { Authorization: `Bearer ${token}` } });
      updateUser(res.data.user);
      setIsEditing(false);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setForm({
        name:    user.name   || '',
        bio:     user.profile?.bio       || '',
        jobTitle: user.profile?.jobTitle  || '',
        company:  user.profile?.company   || '',
        location: user.profile?.location  || '',
        timezone: user.profile?.timezone  || 'UTC',
        phone:    user.profile?.phone     || '',
        website:  user.profile?.website   || '',
        socialLinks: {
          linkedin: user.profile?.socialLinks?.linkedin || '',
          twitter:  user.profile?.socialLinks?.twitter  || '',
          github:   user.profile?.socialLinks?.github   || '',
        }
      });
    }
    setIsEditing(false);
  };

  const setField = (path, val) => {
    if (path.includes('.')) {
      const [a, b] = path.split('.');
      setForm(prev => ({ ...prev, [a]: { ...prev[a], [b]: val } }));
    } else {
      setForm(prev => ({ ...prev, [path]: val }));
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Max file size is 5MB'); return; }
    setAvatarUploading(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/auth/avatar', fd, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      updateUser(res.data.user);
      toast.success('Profile picture updated!');
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleAvatarRemove = async () => {
    setAvatarUploading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete('/api/auth/avatar', { headers: { Authorization: `Bearer ${token}` } });
      updateUser(res.data.user);
      toast.success('Profile picture removed');
    } catch {
      toast.error('Failed to remove image');
    } finally {
      setAvatarUploading(false);
    }
  };

  const avatarUrl = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`)
    : null;

  const initials = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .3 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Manage your personal information and account details</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isEditing ? (
            <>
              <button className="btn btn-secondary" onClick={handleCancel} disabled={loading}><X size={15} /> Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                <Save size={15} />{loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
              <Edit3 size={15} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Avatar card */}
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 32 }}>
            {/* Avatar */}
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%', overflow: 'hidden',
                background: 'linear-gradient(135deg, var(--accent), var(--violet))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', fontWeight: 800, color: '#fff',
                margin: '0 auto', boxShadow: '0 0 24px var(--accent-glow)',
                position: 'relative',
              }}>
                {avatarUrl
                  ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : initials
                }
                {avatarUploading && (
                  <div style={{
                    position: 'absolute', inset: 0, background: 'rgba(0,0,0,.65)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '50%', fontSize: '.7rem', color: '#fff'
                  }}>...</div>
                )}
              </div>
              {isEditing && (
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 10 }}>
                  <input type="file" id="avatar-input" accept="image/*"
                    onChange={handleAvatarUpload} style={{ display: 'none' }} />
                  <button className="btn btn-secondary btn-sm" disabled={avatarUploading}
                    onClick={() => document.getElementById('avatar-input').click()}>
                    <Camera size={13} /> Upload
                  </button>
                  {avatarUrl && (
                    <button className="btn btn-danger btn-sm" disabled={avatarUploading}
                      onClick={handleAvatarRemove}>
                      <X size={13} /> Remove
                    </button>
                  )}
                </div>
              )}
            </div>

            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 4 }}>
              {form.name || user?.name}
            </h2>
            {form.jobTitle && (
              <p style={{ fontSize: '.875rem', color: 'var(--text-2)', marginBottom: 4 }}>
                {form.jobTitle}{form.company && ` · ${form.company}`}
              </p>
            )}
            {form.location && (
              <p style={{ fontSize: '.8rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <MapPin size={12} />{form.location}
              </p>
            )}
            {form.bio && (
              <p style={{ fontSize: '.875rem', color: 'var(--text-2)', fontStyle: 'italic', marginTop: 12, lineHeight: 1.6 }}>
                "{form.bio}"
              </p>
            )}
            <div style={{ marginTop: 16, fontSize: '.75rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Calendar size={12} />
              Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
            </div>

            {/* Social links */}
            {(form.socialLinks.linkedin || form.socialLinks.twitter || form.socialLinks.github) && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16 }}>
                {form.socialLinks.linkedin && <a href={form.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hover)' }}><Linkedin size={18} /></a>}
                {form.socialLinks.twitter  && <a href={form.socialLinks.twitter}  target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hover)' }}><Twitter  size={18} /></a>}
                {form.socialLinks.github   && <a href={form.socialLinks.github}   target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hover)' }}><Github   size={18} /></a>}
              </div>
            )}
          </div>
        </div>

        {/* Info card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header"><h3><User size={16} /> Personal Information</h3></div>
            <div className="card-body">
              <Field label="Full Name" icon={User}>
                {isEditing
                  ? <input className="form-input" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="Your full name" />
                  : <p style={{ color: 'var(--text-1)', fontSize: '.9rem', padding: '4px 0' }}>{form.name || '—'}</p>
                }
              </Field>
              <Field label="Email Address" icon={Mail}>
                <p style={{ color: 'var(--text-2)', fontSize: '.875rem', padding: '4px 0' }}>
                  {user?.email}
                  <span style={{ color: 'var(--text-3)', marginLeft: 6, fontSize: '.75rem' }}>(Cannot change)</span>
                </p>
              </Field>
              <Field label="Bio">
                {isEditing
                  ? <textarea className="form-textarea" value={form.bio} onChange={e => setField('bio', e.target.value)} placeholder="Tell us about yourself..." maxLength={500} />
                  : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>{form.bio || 'No bio added yet'}</p>
                }
              </Field>
              <div className="grid-2" style={{ gap: 12 }}>
                <Field label="Job Title" icon={Briefcase}>
                  {isEditing
                    ? <input className="form-input" value={form.jobTitle} onChange={e => setField('jobTitle', e.target.value)} placeholder="e.g. Developer" />
                    : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>{form.jobTitle || '—'}</p>
                  }
                </Field>
                <Field label="Company" icon={Building}>
                  {isEditing
                    ? <input className="form-input" value={form.company} onChange={e => setField('company', e.target.value)} placeholder="e.g. Acme Corp" />
                    : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>{form.company || '—'}</p>
                  }
                </Field>
              </div>
              <div className="grid-2" style={{ gap: 12 }}>
                <Field label="Phone" icon={Phone}>
                  {isEditing
                    ? <input className="form-input" type="tel" value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="+1 555 0000" />
                    : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>{form.phone || '—'}</p>
                  }
                </Field>
                <Field label="Location" icon={MapPin}>
                  {isEditing
                    ? <input className="form-input" value={form.location} onChange={e => setField('location', e.target.value)} placeholder="City, Country" />
                    : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>{form.location || '—'}</p>
                  }
                </Field>
              </div>
              <Field label="Website" icon={Globe}>
                {isEditing
                  ? <input className="form-input" type="url" value={form.website} onChange={e => setField('website', e.target.value)} placeholder="https://yourwebsite.com" />
                  : form.website
                    ? <a href={form.website} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-hover)', fontSize: '.875rem', padding: '4px 0', display: 'block' }}>{form.website}</a>
                    : <p style={{ color: 'var(--text-1)', fontSize: '.875rem', padding: '4px 0' }}>—</p>
                }
              </Field>
            </div>
          </div>

          {isEditing && (
            <div className="card">
              <div className="card-header"><h3>Social Links</h3></div>
              <div className="card-body">
                <Field label="LinkedIn"><input className="form-input" value={form.socialLinks.linkedin} onChange={e => setField('socialLinks.linkedin', e.target.value)} placeholder="https://linkedin.com/in/username" /></Field>
                <Field label="Twitter / X"><input className="form-input" value={form.socialLinks.twitter} onChange={e => setField('socialLinks.twitter', e.target.value)} placeholder="https://twitter.com/username" /></Field>
                <Field label="GitHub"><input className="form-input" value={form.socialLinks.github} onChange={e => setField('socialLinks.github', e.target.value)} placeholder="https://github.com/username" /></Field>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;
