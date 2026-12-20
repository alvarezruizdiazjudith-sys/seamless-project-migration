package app.seamlessprojectmigration.qtmns4.personal;

import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

final class Vault {
  private static final String ALIAS = "athene.records.v1";

  private static synchronized SecretKey key(boolean create) throws Exception {
    KeyStore store = KeyStore.getInstance("AndroidKeyStore");
    store.load(null);
    if (store.containsAlias(ALIAS)) return (SecretKey) store.getKey(ALIAS, null);
    if (!create) throw new IllegalStateException();
    KeyGenerator gen = KeyGenerator.getInstance("AES", "AndroidKeyStore");
    gen.init(
        new KeyGenParameterSpec.Builder(
                ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setKeySize(256)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .build());
    return gen.generateKey();
  }

  static String seal(String text) throws Exception {
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.ENCRYPT_MODE, key(true));
    byte[] iv = cipher.getIV();
    if (iv.length != 12) throw new IllegalStateException();
    byte[] data = cipher.doFinal(text.getBytes(StandardCharsets.UTF_8));
    byte[] out = Arrays.copyOf(iv, iv.length + data.length);
    System.arraycopy(data, 0, out, iv.length, data.length);
    return Base64.encodeToString(out, Base64.NO_WRAP);
  }

  static String open(String text) throws Exception {
    byte[] in = Base64.decode(text, Base64.NO_WRAP);
    if (in.length < 28) throw new IllegalArgumentException();
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.DECRYPT_MODE, key(false), new GCMParameterSpec(128, in, 0, 12));
    return new String(cipher.doFinal(in, 12, in.length - 12), StandardCharsets.UTF_8);
  }
}
