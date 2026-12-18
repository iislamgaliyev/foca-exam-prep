# Cryptography, digital signatures and PKI

## Overview and key terms

The exam text for this topic is: *"Algorithmic control: encryptions, digital signatures, hash functions. AES and RSA algorithms. Public Key Infrastructure, certificate authorities."*

In information security, **controls** are the measures that protect information. They are often grouped as **physical** controls (locks, guards), **administrative** controls (policies, training) and **logical or algorithmic** controls: protection that comes from algorithms. Cryptography is the main algorithmic control. It protects data even when an attacker can read, copy or change it, for example on the internet or on a stolen laptop.

This lesson covers four building blocks and one system built from them:

1. **Encryption** keeps data **confidential**. Symmetric encryption (AES) uses one shared key; asymmetric encryption (RSA) uses a key pair.
2. **Hash functions** (SHA-256) give a short fingerprint of any data and detect changes (**integrity**).
3. **Message authentication codes** (HMAC) prove that a message comes from someone who knows a shared key.
4. **Digital signatures** prove who created a message (**authentication**), that it was not changed (**integrity**) and that the signer cannot deny it later (**non-repudiation**).
5. **Public Key Infrastructure (PKI)** answers the question "is this public key really Alice's?" with **certificates** issued by **certificate authorities (CAs)**. PKI is what makes HTTPS work.

### The security goals

| Goal | Question it answers | Main tool |
|---|---|---|
| **Confidentiality** | Can only the intended reader understand the data? | Encryption (AES, RSA, hybrid) |
| **Integrity** | Has the data been changed? | Hash functions, MACs, signatures |
| **Authentication** | Who sent this / who am I talking to? | MACs, signatures, certificates |
| **Non-repudiation** | Can the sender later deny having sent it? | Digital signatures (not MACs) |
| **Availability** | Is the service usable? | Not solved by cryptography (redundancy, DDoS protection) |

### Key terms

| Term | Meaning |
|---|---|
| Plaintext ($P$ or $m$) | The readable original message |
| Ciphertext ($C$ or $c$) | The encrypted, unreadable form |
| Key ($K$) | The secret parameter that controls encryption and decryption |
| Encryption / decryption | $C = E_K(P)$ and $P = D_K(C)$ |
| Cipher | An encryption algorithm together with its decryption algorithm |
| Key space | The set of all possible keys; a $k$-bit key gives $2^k$ keys |
| Cryptanalysis | Breaking ciphers without knowing the key |
| Brute force (exhaustive key search) | Trying every key; on average half the key space |
| Symmetric cipher | Same secret key for encryption and decryption (AES, DES, ChaCha20) |
| Asymmetric (public-key) cipher | Public key for encryption, private key for decryption (RSA, ECC) |
| Block cipher / stream cipher | Encrypts fixed-size blocks / encrypts a stream bit by bit or byte by byte |
| Hash function | Maps any input to a fixed-length digest; one-way and collision-resistant |
| MAC | Message authentication code: a keyed checksum (e.g. HMAC) |
| Digital signature | Value computed with a private key; anyone can verify it with the public key |
| Certificate | A CA-signed document binding a public key to an identity (X.509) |
| CA / RA | Certificate authority (signs certificates) / registration authority (checks identities) |
| PKI | The CAs, policies, certificates, revocation services and software that manage public keys |

### Kerckhoffs's principle

**Kerckhoffs's principle** (1883): *a cryptosystem should be secure even if everything about it, except the key, is public.* The algorithm is assumed to be known to the attacker; only the key is secret. Claude Shannon put it as "the enemy knows the system". This is why AES and RSA are public standards that thousands of experts have attacked for decades. The opposite approach, **security through obscurity** (hiding the algorithm), fails as soon as the algorithm leaks, and it cannot be reviewed.

```mermaid
flowchart LR
    A["Alice: plaintext P"] -->|"encrypt with key K"| C["Ciphertext C"]
    C -->|"insecure channel"| B["Bob: decrypt with key K"]
    B --> P2["Plaintext P"]
    C -.->|"can read C, knows the algorithm"| E["Eve: attacker"]
```

## Cryptography basics: attacks and security levels

### Definition

**Cryptography** is the science of protecting information with mathematical algorithms. A **cryptosystem** consists of a plaintext space, a ciphertext space, a key space, an encryption algorithm $E$ and a decryption algorithm $D$ such that $D_K(E_K(P)) = P$ for every key and plaintext. **Cryptanalysis** studies how to break cryptosystems; cryptography and cryptanalysis together are **cryptology**.

### Attack models

We describe an attack by what the attacker has:

| Attack | Attacker has | Example |
|---|---|---|
| **Ciphertext-only** | Only ciphertexts | Frequency analysis of a substitution cipher |
| **Known-plaintext** | Some plaintext–ciphertext pairs | Knowing that every message starts with "Dear Sir" |
| **Chosen-plaintext** | Can encrypt plaintexts of their choice | Public-key encryption: anyone can encrypt |
| **Chosen-ciphertext** | Can get chosen ciphertexts decrypted | Padding-oracle attacks on servers |
| **Brute force** | Enough computing power to try keys | Searching all $2^{56}$ DES keys |

A modern cipher must resist all of these. "Secure" means: no attack is significantly faster than brute force.

### Security level in bits

A cipher has **$k$-bit security** if breaking it takes about $2^k$ operations. A brute-force search of a $k$-bit key needs $2^k$ tries in the worst case and $2^{k-1}$ on average. Each extra key bit doubles the work.

| Security level | Status |
|---|---|
| 56 bits (DES) | Broken by brute force (1998, in days; today in hours) |
| 80 bits | Legacy, no longer acceptable |
| 112 bits | Minimum for new systems (e.g. 3DES, RSA-2048) |
| 128 bits | Standard today (AES-128, RSA-3072, 256-bit ECC) |
| 256 bits | Long-term and post-quantum margin for symmetric ciphers (AES-256) |

### Intuition

Think of a safe. Kerckhoffs says that everyone may know the brand and model of the safe; the only secret is the combination. A good safe is one where the fastest way in is to try every combination, and there are so many combinations that this takes longer than the universe has existed.

> [!EXAMPLE] How long does brute force take?
> An attacker can test $10^{12}$ keys per second (a large GPU cluster).
>
> - **DES**, 56-bit key: $2^{56} \approx 7.2 \times 10^{16}$ keys. Worst case $7.2 \times 10^{16} / 10^{12} = 72\,000$ s, which is **20 hours**. Broken.
> - **AES-128**: $2^{128} \approx 3.4 \times 10^{38}$ keys. Time $\approx 3.4 \times 10^{26}$ s, about $10^{19}$ years. The universe is about $1.4 \times 10^{10}$ years old. Safe.
> - Adding **one bit** to the key doubles the time; adding 10 bits multiplies it by $2^{10} = 1024$.

> [!EXAMPLE] Classifying attacks
> | Situation | Attack model |
> |---|---|
> | Eve intercepts encrypted Wi-Fi traffic and nothing else | Ciphertext-only |
> | Eve knows that an encrypted file is a PDF, which always starts with `%PDF` | Known-plaintext |
> | Eve uses Bob's public key to encrypt guesses and compares them with an intercepted ciphertext | Chosen-plaintext |
> | Eve sends modified ciphertexts to a server and watches its error messages | Chosen-ciphertext |

> [!WATCH-OUT]
> - Kerckhoffs's principle does **not** mean "publish your keys". It means the *algorithm* is public and the *key* is the only secret.
> - A long key does not help if the algorithm is weak. The substitution cipher has about $2^{88}$ keys, more than DES, but is broken in minutes by frequency analysis. Key length is a necessary condition, not a sufficient one.
> - Encoding (Base64, hexadecimal) is **not** encryption: there is no key, and anyone can decode it.

## Classical ciphers and the one-time pad

### Definition

Classical ciphers work on letters. There are two basic operations, and modern ciphers still use both:

- **Substitution**: replace each symbol with another (confusion).
- **Transposition (permutation)**: rearrange the positions of symbols (diffusion).

**Shannon** named the two properties a good cipher needs: **confusion** (the relationship between key and ciphertext is complex) and **diffusion** (each plaintext bit affects many ciphertext bits).

| Cipher | How it works | Key space | How it is broken |
|---|---|---|---|
| **Caesar (shift)** | Shift each letter by $k$ positions: $c = (p + k) \bmod 26$ | 25 useful keys | Brute force: try all 25 |
| **Monoalphabetic substitution** | Any permutation of the alphabet | $26! \approx 4 \times 10^{26} \approx 2^{88}$ | Letter frequency analysis |
| **Vigenère** | Several Caesar shifts given by a keyword, used in turn | $26^{L}$ for keyword length $L$ | Find $L$ (Kasiski test), then frequency analysis per position |
| **Transposition** | Write in rows, read in columns | Number of column orders | Anagramming, known words |
| **One-time pad (Vernam)** | $C = P \oplus K$ with a truly random key as long as the message, used once | $2^{n}$ for $n$ bits | **Unbreakable** if used correctly |

### The one-time pad

The **one-time pad** XORs the plaintext with a random key of the same length. XOR ($\oplus$) is addition modulo 2: $0 \oplus 0 = 0$, $0 \oplus 1 = 1$, $1 \oplus 0 = 1$, $1 \oplus 1 = 0$. Because $K \oplus K = 0$, decryption is the same operation: $C \oplus K = P \oplus K \oplus K = P$.

Shannon proved that the one-time pad has **perfect secrecy**: the ciphertext gives no information about the plaintext, because every plaintext of that length is equally possible with some key. The conditions are strict: the key must be **truly random**, **at least as long as the message**, **kept secret** and **never reused**. That makes it impractical: sharing the key is as hard as sharing the message.

### Intuition

Caesar and substitution ciphers keep the "shape" of the language: the most common letter in English (E) becomes the most common ciphertext letter. The one-time pad destroys every pattern, because each bit is flipped by an independent coin toss.

> [!EXAMPLE] Caesar cipher with $k = 3$
> Encrypt HELLO: H(7) → K(10), E(4) → H(7), L(11) → O(14), L → O, O(14) → R(17). Ciphertext: **KHOOR**.
>
> To decrypt, shift back: $p = (c - 3) \bmod 26$. For a ciphertext letter A (0): $(0 - 3) \bmod 26 = 23$, which is X.
>
> An attacker who does not know $k$ simply tries all 25 shifts and picks the one that gives readable text.

> [!EXAMPLE] One-time pad with bits
> Plaintext $P = 1011\,0110$, key $K = 0110\,1100$.
>
> $C = P \oplus K$:
>
> | | bits |
> |---|---|
> | $P$ | 1 0 1 1 0 1 1 0 |
> | $K$ | 0 1 1 0 1 1 0 0 |
> | $C = P \oplus K$ | 1 1 0 1 1 0 1 0 |
>
> Decrypt: $C \oplus K = 1101\,1010 \oplus 0110\,1100 = 1011\,0110 = P$.

> [!EXAMPLE] Why reusing the pad is fatal
> If the same key encrypts two messages, $C_1 = P_1 \oplus K$ and $C_2 = P_2 \oplus K$, then
> $$C_1 \oplus C_2 = P_1 \oplus P_2.$$
> The key cancels out. The XOR of two English texts can be separated with frequency analysis and guessed words ("crib dragging"). The Soviet "Venona" messages were partly decrypted in this way because pads were reused.

> [!WATCH-OUT]
> - A huge key space alone does not make a cipher secure: monoalphabetic substitution has $26! \approx 2^{88}$ keys and is still easy to break by frequency analysis.
> - The one-time pad is perfectly secure only if *all* conditions hold. A pseudo-random key from a short seed is a **stream cipher**, not a one-time pad; it has only computational security.
> - The one-time pad gives confidentiality but **no integrity**: flipping a ciphertext bit flips the same plaintext bit, and the receiver cannot notice.

## Symmetric and asymmetric cryptography

### Definition

- **Symmetric (secret-key) cryptography**: sender and receiver share **one secret key** $K$. $C = E_K(P)$, $P = D_K(C)$. Examples: AES, ChaCha20, DES, 3DES.
- **Asymmetric (public-key) cryptography**: each user has a **key pair**: a **public key** $PU$ that everyone may know and a **private key** $PR$ that only the owner has. What one key does, only the other key undoes. Examples: RSA, Diffie–Hellman, elliptic-curve cryptography (ECDH, ECDSA, Ed25519). Public-key cryptography was published by Diffie and Hellman in 1976; RSA followed in 1977.

| Property | Symmetric | Asymmetric |
|---|---|---|
| Keys | One shared secret key | Public key + private key per user |
| Speed | Very fast (hardware AES: gigabytes per second) | 100–1000 times slower |
| Key length for 128-bit security | 128 bits | RSA 3072 bits, ECC 256 bits |
| Key distribution | Hard: the key must be shared secretly beforehand | Easy: publish the public key (but it must be authentic → PKI) |
| Keys for $n$ users | $n(n-1)/2$ | $n$ key pairs ($2n$ keys) |
| Used for | Bulk data encryption | Key exchange, digital signatures, encrypting small data (keys) |

### Using the key pair

| Purpose | Sender uses | Receiver uses |
|---|---|---|
| **Confidentiality** (only Bob can read) | Bob's **public** key to encrypt | Bob's **private** key to decrypt |
| **Signature** (proves it is from Alice) | Alice's **private** key to sign | Alice's **public** key to verify |

### Intuition

A symmetric key is like a house key: everyone who should enter needs a copy, and copies must be handed over in person. A public key is like a **padlock** that Bob hands out freely: anyone can snap it shut on a box, but only Bob has the key that opens it.

> [!EXAMPLE] Counting keys
> A company has $n = 100$ employees and every pair must be able to talk privately.
>
> - **Symmetric**: every pair needs its own key: $\binom{100}{2} = \dfrac{100 \cdot 99}{2} = 4950$ keys. Each employee stores 99 keys. A new employee adds 100 new keys.
> - **Asymmetric**: each employee has one key pair: 100 pairs, so $2 \cdot 100 = 200$ keys in total (100 public, 100 private). A new employee adds one pair.
>
> For $n = 1000$: $\dfrac{1000 \cdot 999}{2} = 499\,500$ symmetric keys versus 1000 key pairs. The quadratic growth is the **key distribution problem** of symmetric cryptography.

> [!EXAMPLE] Which key does what?
> Alice wants to send Bob a secret, signed message.
>
> 1. Alice **signs** with **her private key** (only she has it, so it proves authorship).
> 2. Alice **encrypts** with **Bob's public key** (only Bob can decrypt).
> 3. Bob **decrypts** with **his private key**.
> 4. Bob **verifies** the signature with **Alice's public key**.
>
> Memory aid: *encrypt to the receiver, sign as the sender*.

> [!WATCH-OUT]
> - Never "encrypt with the private key" to keep something secret: anyone with the public key can undo it. Using the private key gives authenticity (a signature), not confidentiality.
> - Asymmetric cryptography does not replace symmetric cryptography. It is far too slow for large data, so real systems use **hybrid encryption** (see below).
> - Public keys need not be secret, but they must be **authentic**. If Eve can swap her key for Bob's (man-in-the-middle), encryption to "Bob" goes to Eve. Solving this is the job of PKI.

## Block ciphers, stream ciphers and modes of operation

### Definition

- A **block cipher** encrypts a fixed-size block of bits with a key: AES uses 128-bit blocks, DES 64-bit blocks. For a fixed key it is a permutation of all possible blocks.
- A **stream cipher** generates a pseudo-random **keystream** from a key (and a nonce) and XORs it with the plaintext: $C_i = P_i \oplus S_i$. Examples: ChaCha20, the old RC4 (broken), and any block cipher in CTR mode.

A message is usually longer than one block, so a block cipher is used in a **mode of operation**. Messages that are not a multiple of the block size are **padded** (PKCS#7 padding adds $k$ bytes of value $k$).

| Mode | Formula | Properties |
|---|---|---|
| **ECB** (Electronic Codebook) | $C_i = E_K(P_i)$ | Each block alone; identical plaintext blocks give identical ciphertext blocks. **Insecure for data.** |
| **CBC** (Cipher Block Chaining) | $C_i = E_K(P_i \oplus C_{i-1})$, $C_0 = IV$ | Random, unpredictable IV; encryption is sequential; needs padding |
| **CTR** (Counter) | $C_i = P_i \oplus E_K(\text{nonce} \parallel i)$ | Turns a block cipher into a stream cipher; parallel; no padding; nonce must never repeat with the same key |
| **GCM** (Galois/Counter Mode) | CTR encryption + GHASH authentication tag | **Authenticated encryption (AEAD)**: confidentiality and integrity; used in TLS 1.3 |

The **IV** (initialisation vector) or **nonce** is not secret; it is sent with the ciphertext. Its job is to make encryptions of the same message different.

```mermaid
flowchart LR
    IV["IV"] --> X1(("XOR"))
    P1["P1"] --> X1
    X1 --> E1["E with key K"]
    E1 --> C1["C1"]
    C1 --> X2(("XOR"))
    P2["P2"] --> X2
    X2 --> E2["E with key K"]
    E2 --> C2["C2"]
```

### Intuition

ECB is like a codebook: the word "ATTACK" always becomes "QZMRTX". An observer cannot read the words but can still see which ones repeat. The famous "ECB penguin" picture shows that an image encrypted with ECB still shows the penguin's outline. CBC mixes each block with the previous ciphertext, so repetition disappears. CTR encrypts a counter and uses the result like a one-time pad.

> [!EXAMPLE] ECB versus CBC with a toy cipher
> Use 4-bit blocks and a toy "block cipher" $E(x)$ = XOR with 1010, then rotate left by one bit. The message has two **identical** blocks: $P_1 = P_2 = 0110$.
>
> **ECB**: $E(0110)$: $0110 \oplus 1010 = 1100$, rotate left → $1001$. So $C_1 = C_2 = 1001$. The attacker sees that the two blocks are equal.
>
> **CBC** with $IV = 0011$:
>
> - $P_1 \oplus IV = 0110 \oplus 0011 = 0101$; $E(0101)$: $0101 \oplus 1010 = 1111$ → rotate → $C_1 = 1111$.
> - $P_2 \oplus C_1 = 0110 \oplus 1111 = 1001$; $E(1001)$: $1001 \oplus 1010 = 0011$ → rotate → $C_2 = 0110$.
>
> Ciphertext $IV \parallel C_1 \parallel C_2 = 0011\;1111\;0110$. The two equal plaintext blocks now give different ciphertext blocks.

> [!EXAMPLE] Choosing a mode
> | Requirement | Mode |
> |---|---|
> | Encrypt a database field and detect tampering | AES-GCM |
> | Random access to any block of a large encrypted disk image | CTR (or the disk mode XTS) |
> | Legacy system, encryption only | CBC with a random IV, plus a MAC |
> | Encrypt a single 128-bit random key with another key | ECB is acceptable here (one block, random data), but key-wrap modes are better |

> [!WATCH-OUT]
> - **Never use ECB** for real data: it leaks patterns.
> - In CTR and GCM, **reusing a nonce with the same key** is a disaster: the keystream repeats, so $C_1 \oplus C_2 = P_1 \oplus P_2$, exactly like a reused one-time pad. In GCM it also lets the attacker forge tags.
> - A CBC IV must be **unpredictable** (random), not just unique. A predictable IV enabled the BEAST attack on TLS 1.0.
> - Encryption alone does not protect integrity. CBC and CTR ciphertexts can be modified; use an AEAD mode (GCM, ChaCha20-Poly1305) or add a MAC.

## DES, 3DES and AES

### DES and 3DES

The **Data Encryption Standard (DES)** was published in 1977 (based on IBM's Lucifer). It is a **Feistel cipher** with a **64-bit block**, a **56-bit effective key** (the key is 64 bits, 8 of them parity bits) and **16 rounds**. In a Feistel round the block is split into halves $L$ and $R$: $L_{i} = R_{i-1}$, $R_{i} = L_{i-1} \oplus f(R_{i-1}, K_i)$. Decryption is the same circuit with the round keys in reverse order. The 56-bit key is too short: DES was broken by brute force in 1998 (the EFF "Deep Crack" machine, 56 hours).

**Triple DES (3DES, TDEA)** applies DES three times in **EDE** form: $C = E_{K_3}(D_{K_2}(E_{K_1}(P)))$. With three keys the key is 168 bits but the effective security is about **112 bits** because of the **meet-in-the-middle** attack. (Double DES gives only about 57 bits for the same reason, so it was never used.) With $K_1 = K_2 = K_3$, EDE equals single DES, which gave backward compatibility. 3DES is slow and its 64-bit block is too small (Sweet32 attack); NIST disallowed it for encryption after 2023.

### AES

The **Advanced Encryption Standard (AES)** was chosen by NIST in an open competition (1997–2000). The winner was **Rijndael** by the Belgian cryptographers Joan Daemen and Vincent Rijmen; it became FIPS 197 in 2001. AES is a **substitution–permutation network (SPN)**, not a Feistel cipher.

| Variant | Key length | Rounds | Round keys (128-bit) |
|---|---|---|---|
| AES-128 | 128 bits | **10** | 11 |
| AES-192 | 192 bits | **12** | 13 |
| AES-256 | 256 bits | **14** | 15 |

The **block size is always 128 bits** (16 bytes). The 16 bytes are arranged as a $4 \times 4$ matrix of bytes called the **state**, filled **column by column**.

**Structure of AES encryption**

1. **Initial round**: AddRoundKey with round key 0 (the original key for AES-128).
2. **Main rounds** (9, 11 or 13 of them), each with four steps:
   - **SubBytes**: replace every byte by another using a fixed 256-entry **S-box** (based on the multiplicative inverse in $GF(2^8)$ plus an affine transformation). This is the only **non-linear** step; it gives **confusion**.
   - **ShiftRows**: rotate row $r$ of the state left by $r$ bytes (row 0 by 0, row 1 by 1, row 2 by 2, row 3 by 3). Gives **diffusion** across columns.
   - **MixColumns**: multiply each column by a fixed matrix over $GF(2^8)$. Every output byte of a column depends on all four input bytes. Gives **diffusion** within columns.
   - **AddRoundKey**: XOR the state with the 128-bit round key.
3. **Final round**: SubBytes, ShiftRows, AddRoundKey, **without MixColumns**.

**Key expansion (key schedule)** derives the round keys from the cipher key. For AES-128 the 16-byte key becomes 44 words of 4 bytes (11 round keys). Each new word is the XOR of the previous word and the word four positions back; every fourth word first goes through RotWord (rotate bytes), SubWord (S-box) and XOR with a round constant (Rcon).

**Decryption** uses the inverse steps (InvSubBytes, InvShiftRows, InvMixColumns, AddRoundKey, since XOR is its own inverse) with the round keys in reverse order.

```mermaid
flowchart TD
    P["Plaintext block: 128 bits"] --> ARK0["AddRoundKey with round key 0"]
    ARK0 --> R["Rounds 1 to 9: SubBytes, ShiftRows, MixColumns, AddRoundKey"]
    R --> F["Round 10: SubBytes, ShiftRows, AddRoundKey, no MixColumns"]
    F --> C["Ciphertext block: 128 bits"]
    K["128-bit key"] --> KE["Key expansion: 11 round keys"]
    KE -.-> ARK0
    KE -.-> R
    KE -.-> F
```

### Intuition

Each AES round stirs the data in two directions: SubBytes scrambles each byte unpredictably, ShiftRows and MixColumns spread every byte to every other position, and AddRoundKey mixes in the secret. After two rounds every output bit depends on every input bit; ten rounds leave a comfortable margin.

> [!EXAMPLE] AddRoundKey and SubBytes on one byte
> This is the first byte of the official FIPS-197 test vector. The plaintext byte is $\texttt{32}_{16}$ and the key byte is $\texttt{2B}_{16}$.
>
> | | hex | binary |
> |---|---|---|
> | Plaintext byte | 32 | 0011 0010 |
> | Key byte | 2B | 0010 1011 |
> | XOR (AddRoundKey) | **19** | 0001 1001 |
>
> Then SubBytes looks up row 1, column 9 of the S-box: $S(\texttt{19}) = \texttt{D4}$. (For reference, $S(\texttt{00}) = \texttt{63}$.) You will never have to reproduce the S-box from memory; you should be able to do the XOR.

> [!EXAMPLE] ShiftRows on a state
> Write the state with letters for bytes. Row $r$ rotates left by $r$ positions:
>
> | Before | | | | → | After | | | |
> |---|---|---|---|---|---|---|---|---|
> | a0 | a1 | a2 | a3 | | a0 | a1 | a2 | a3 |
> | b0 | b1 | b2 | b3 | | b1 | b2 | b3 | b0 |
> | c0 | c1 | c2 | c3 | | c2 | c3 | c0 | c1 |
> | d0 | d1 | d2 | d3 | | d3 | d0 | d1 | d2 |
>
> After ShiftRows, the first column contains a0, b1, c2, d3: one byte from each original column. MixColumns then mixes these four bytes, so one round already spreads each column into all four columns.

> [!EXAMPLE] Counting AES operations
> AES-128 has 10 rounds. SubBytes, ShiftRows and AddRoundKey appear in all 10, MixColumns only in rounds 1–9 (**9 times**), and there is one extra AddRoundKey before round 1, so AddRoundKey is applied **11 times**, matching the 11 round keys. For AES-256: 14 rounds, 13 MixColumns, 15 AddRoundKeys.

> [!WATCH-OUT]
> - AES always has a **128-bit block**. The numbers 128/192/256 are **key** lengths. (Rijndael itself also allowed larger blocks, but those are not part of AES.)
> - The last round has **no MixColumns** (it would add nothing to security and would make decryption less symmetric). There is an extra AddRoundKey at the start.
> - AES is **not** a Feistel cipher (DES is). AES decryption needs the inverse steps.
> - 3DES has a 168-bit key but only about **112-bit** security. "More key bits" is not the same as "more security".
> - AES is secure, but the *mode* matters: AES-ECB is still insecure.

## RSA: key generation, encryption and decryption

### Modular arithmetic you need

- $a \bmod n$ is the remainder after dividing $a$ by $n$. $a \equiv b \pmod{n}$ means $n$ divides $a - b$.
- $\gcd(a, b)$ is the greatest common divisor. $a$ and $b$ are **coprime** if $\gcd(a, b) = 1$.
- **Euler's totient** $\varphi(n)$ counts the numbers $1 \ldots n$ coprime to $n$. For a prime $p$: $\varphi(p) = p - 1$. For distinct primes: $\varphi(pq) = (p-1)(q-1)$.
- **Euler's theorem**: if $\gcd(m, n) = 1$ then $m^{\varphi(n)} \equiv 1 \pmod{n}$. For a prime $p$ this is **Fermat's little theorem**: $m^{p-1} \equiv 1 \pmod{p}$.
- The **modular inverse** $d$ of $e$ modulo $\varphi(n)$ satisfies $e \cdot d \equiv 1 \pmod{\varphi(n)}$. It exists exactly when $\gcd(e, \varphi(n)) = 1$ and is found with the **extended Euclidean algorithm**.

### Definition: the RSA algorithm

RSA (Rivest, Shamir, Adleman, 1977) is the classic public-key system.

**Key generation**

1. Choose two large random primes $p$ and $q$ (each about 1024–1536 bits).
2. Compute the **modulus** $n = p \cdot q$.
3. Compute $\varphi(n) = (p-1)(q-1)$.
4. Choose the **public exponent** $e$ with $1 < e < \varphi(n)$ and $\gcd(e, \varphi(n)) = 1$. In practice $e = 65537 = 2^{16} + 1$.
5. Compute the **private exponent** $d = e^{-1} \bmod \varphi(n)$, i.e. $e \cdot d \equiv 1 \pmod{\varphi(n)}$.
6. **Public key** $(n, e)$; **private key** $(n, d)$. Keep $p$, $q$ and $\varphi(n)$ secret (or destroy them).

**Encryption** of a message $m$ with $0 \le m < n$: $c = m^e \bmod n$.

**Decryption**: $m = c^d \bmod n$.

**Why it works**: $ed = 1 + k\varphi(n)$ for some integer $k$, so $c^d = m^{ed} = m \cdot (m^{\varphi(n)})^k \equiv m \cdot 1^k = m \pmod{n}$ by Euler's theorem (and the result also holds when $m$ is not coprime to $n$).

*Convention*: this lesson uses Euler's $\varphi(n)$, as most textbooks do. Real implementations (PKCS#1) often use the Carmichael function $\lambda(n) = \operatorname{lcm}(p-1, q-1)$, which gives a smaller but equally valid $d$. With either one, the encryption and decryption formulas are the same.

**Security** rests on the **factoring problem**: from $n$ alone it is infeasible to find $p$ and $q$, and without them you cannot compute $\varphi(n)$ or $d$. Anyone who factors $n$ can compute $d$ exactly as in key generation. Key sizes: **2048 bits** is the minimum today (about 112-bit security), **3072 bits** gives about 128-bit security, and 4096 bits is used for long-lived keys. A large quantum computer running **Shor's algorithm** would break RSA.

### The extended Euclidean algorithm

To find $d = 17^{-1} \bmod 3120$, first run Euclid's algorithm, then work backwards:

| Step | Division |
|---|---|
| 1 | $3120 = 183 \cdot 17 + 9$ |
| 2 | $17 = 1 \cdot 9 + 8$ |
| 3 | $9 = 1 \cdot 8 + 1$ |

Back-substitute: $1 = 9 - 8 = 9 - (17 - 9) = 2 \cdot 9 - 17 = 2 \cdot (3120 - 183 \cdot 17) - 17 = 2 \cdot 3120 - 367 \cdot 17$.

So $-367 \cdot 17 \equiv 1 \pmod{3120}$, and $d = -367 + 3120 = 2753$. Check: $17 \cdot 2753 = 46801 = 15 \cdot 3120 + 1$. ✓

### Square-and-multiply

Computing $m^e \bmod n$ by multiplying $m$ by itself $e$ times is impossible for real exponents of 2048 bits. **Square-and-multiply** (fast modular exponentiation) uses the binary form of the exponent: square once per bit and multiply when the bit is 1, reducing mod $n$ after every step. It needs about $\log_2 e$ squarings.

```text
function modpow(m, e, n):
    result = 1
    base = m mod n
    while e > 0:
        if e is odd:  result = (result * base) mod n
        base = (base * base) mod n
        e = e div 2
    return result
```

### Intuition

Encryption with $(n, e)$ is easy for anyone. Undoing it needs $d$, and finding $d$ needs $\varphi(n)$, which needs the factors of $n$. Multiplying two primes takes a microsecond; factoring a 2048-bit product would take longer than the age of the universe with known algorithms. This asymmetry is a **trapdoor one-way function**: easy one way, hard the other way, unless you know the trapdoor ($p$ and $q$).

> [!EXAMPLE] Small RSA: $p = 5$, $q = 11$
> 1. $n = 5 \cdot 11 = 55$.
> 2. $\varphi(n) = 4 \cdot 10 = 40$.
> 3. Choose $e = 3$: $\gcd(3, 40) = 1$. ✓
> 4. $d = 3^{-1} \bmod 40$: $40 = 13 \cdot 3 + 1$, so $1 = 40 - 13 \cdot 3$, and $d = -13 + 40 = 27$. Check: $3 \cdot 27 = 81 = 2 \cdot 40 + 1$. ✓
> 5. Public key $(55, 3)$, private key $(55, 27)$.
>
> **Encrypt** $m = 7$: $c = 7^3 \bmod 55 = 343 \bmod 55 = 343 - 6 \cdot 55 = 13$.
>
> **Decrypt** $c = 13$: $13^{27} \bmod 55 = 7$. (By square-and-multiply: $13^2 = 169 \equiv 4$, $13^4 \equiv 16$, $13^8 \equiv 256 \equiv 36$, $13^{16} \equiv 1296 \equiv 31$; $27 = 16 + 8 + 2 + 1$, so $13^{27} \equiv 31 \cdot 36 \cdot 4 \cdot 13$. $31 \cdot 36 = 1116 \equiv 16$; $16 \cdot 4 = 64 \equiv 9$; $9 \cdot 13 = 117 \equiv 7$.) ✓

> [!EXAMPLE] The textbook example: $p = 61$, $q = 53$
> 1. $n = 61 \cdot 53 = 3233$.
> 2. $\varphi(n) = 60 \cdot 52 = 3120$.
> 3. $e = 17$ (prime, and does not divide 3120, so $\gcd = 1$).
> 4. $d = 17^{-1} \bmod 3120 = 2753$ (extended Euclid above).
> 5. Public key $(3233, 17)$, private key $(3233, 2753)$.
>
> **Encrypt** $m = 65$ with square-and-multiply. $17 = 10001_2 = 16 + 1$:
>
> | Power | Computation mod 3233 | Value |
> |---|---|---|
> | $65^1$ | | 65 |
> | $65^2$ | $4225 - 3233$ | 992 |
> | $65^4$ | $992^2 = 984064 \bmod 3233$ | 1232 |
> | $65^8$ | $1232^2 = 1517824 \bmod 3233$ | 1547 |
> | $65^{16}$ | $1547^2 = 2393209 \bmod 3233$ | 789 |
> | $65^{17}$ | $789 \cdot 65 = 51285 \bmod 3233$ | **2790** |
>
> So $c = 2790$, computed with 4 squarings and 1 multiplication instead of 16 multiplications.
>
> **Decrypt**: $2790^{2753} \bmod 3233 = 65$. ✓

> [!WATCH-OUT]
> - $d$ is the inverse of $e$ modulo $\varphi(n)$, **not** modulo $n$. A very common exam mistake.
> - The message must be smaller than $n$ ($0 \le m < n$); longer data is never encrypted block by block with RSA, it is handled by hybrid encryption.
> - **Textbook RSA is insecure**: it is deterministic (the same $m$ always gives the same $c$, so an attacker can test guesses) and malleable ($c \cdot 2^e$ decrypts to $2m$). Real RSA encryption uses randomised padding, **OAEP** (PKCS#1 v2); signatures use **PSS**. The old PKCS#1 v1.5 encryption padding is vulnerable to Bleichenbacher's padding-oracle attack.
> - $p$ and $q$ must be large, random and kept secret; if two keys share a prime, $\gcd(n_1, n_2)$ reveals it instantly.

## Diffie–Hellman key exchange

### Definition

**Diffie–Hellman (DH)** (1976) lets two parties agree on a shared secret over a public channel without ever sending it.

1. Public parameters: a large prime $p$ and a generator $g$ (a primitive root modulo $p$).
2. Alice picks a secret $a$ and sends $A = g^a \bmod p$.
3. Bob picks a secret $b$ and sends $B = g^b \bmod p$.
4. Alice computes $K = B^a \bmod p$; Bob computes $K = A^b \bmod p$. Both get $g^{ab} \bmod p$.

Security rests on the **discrete logarithm problem**: from $g$, $p$ and $g^a \bmod p$ it is infeasible to find $a$ (for a 2048-bit $p$). Modern systems use the elliptic-curve version **ECDH** (e.g. X25519), which gives the same security with much shorter keys.

DH is a **key agreement** method, not an encryption or signature method. **Ephemeral** DH (new $a$, $b$ for every session, written DHE or ECDHE) gives **forward secrecy**: stealing a server's long-term key later does not reveal past session keys.

```mermaid
sequenceDiagram
    participant A as Alice
    participant B as Bob
    Note over A,B: Public: prime p and generator g
    A->>B: A = g^a mod p
    B->>A: B = g^b mod p
    Note over A: K = B^a mod p
    Note over B: K = A^b mod p
```

### Intuition

The classic picture is mixing paint. Both start with a common colour (yellow). Each adds a secret colour and sends the mixture. Each then adds their own secret colour to the other's mixture. Both end with the same brown, but an observer who saw only the two mixtures cannot "unmix" them.

> [!EXAMPLE] Diffie–Hellman with $p = 23$, $g = 5$
> Alice chooses $a = 6$, Bob chooses $b = 15$.
>
> - Alice sends $A = 5^6 \bmod 23 = 15625 \bmod 23 = 8$.
> - Bob sends $B = 5^{15} \bmod 23 = 19$.
> - Alice computes $K = 19^6 \bmod 23 = 2$.
> - Bob computes $K = 8^{15} \bmod 23 = 2$.
>
> Shared secret $K = 2$. Eve saw $p = 23$, $g = 5$, $A = 8$ and $B = 19$; to get $K$ she must solve $5^a \equiv 8 \pmod{23}$, which is easy for 23 but infeasible for a 2048-bit prime.

> [!EXAMPLE] A second exchange: $p = 11$, $g = 2$
> $a = 3$: $A = 2^3 = 8$. $b = 4$: $B = 2^4 = 16 \bmod 11 = 5$.
> Alice: $5^3 = 125 = 11 \cdot 11 + 4$, so $K = 4$. Bob: $8^4 = 4096 = 372 \cdot 11 + 4$, so $K = 4$. ✓

> [!WATCH-OUT]
> - Plain Diffie–Hellman is **unauthenticated**: Eve can sit in the middle and run one exchange with Alice and another with Bob (**man-in-the-middle**). In TLS the server therefore **signs** its DH share, and its certificate proves the signing key.
> - DH does not encrypt anything by itself; the shared secret is fed into a key derivation function to produce symmetric keys (e.g. for AES-GCM).
> - The secret exponents $a$, $b$ are never sent. Only $A$ and $B$ travel over the network.

## Hash functions, MACs and password storage

### Definition

A **cryptographic hash function** $H$ maps a message of any length to a fixed-length **digest** (hash value, fingerprint), e.g. 256 bits for SHA-256. It must be fast to compute and satisfy:

| Property | Meaning | Attack cost for an $n$-bit hash |
|---|---|---|
| **Preimage resistance** (one-way) | Given $h$, it is infeasible to find any $m$ with $H(m) = h$ | about $2^n$ |
| **Second-preimage resistance** (weak collision resistance) | Given $m_1$, infeasible to find $m_2 \ne m_1$ with $H(m_2) = H(m_1)$ | about $2^n$ |
| **Collision resistance** (strong collision resistance) | Infeasible to find **any** pair $m_1 \ne m_2$ with $H(m_1) = H(m_2)$ | about $2^{n/2}$ (birthday bound) |

It should also show the **avalanche effect**: changing one input bit changes about half of the output bits, in an unpredictable way.

Collisions must exist (infinitely many inputs, finitely many outputs); the requirement is that nobody can **find** one.

### The birthday bound

In a group of only **23** people, the chance that two share a birthday is over 50%. In general, after about $\sqrt{N}$ random values out of $N$ possible ones, a repeat is likely. For an $n$-bit hash $N = 2^n$, so a collision is expected after about $2^{n/2}$ hashes. That is why hash outputs are twice as long as the security level: SHA-256 gives 128-bit collision resistance.

### Hash algorithms

| Algorithm | Digest | Status |
|---|---|---|
| MD5 | 128 bits | **Broken**: collisions in seconds (2004); used to forge a CA certificate (2008) |
| SHA-1 | 160 bits | **Broken**: practical collision "SHAttered" (2017); browsers reject SHA-1 certificates |
| SHA-2 (SHA-224, **SHA-256**, SHA-384, SHA-512) | 224–512 bits | Secure, the standard choice (Merkle–Damgård construction) |
| SHA-3 (Keccak) | 224–512 bits | Secure; standardised in 2015; different design (**sponge** construction) as a backup to SHA-2 |

### Uses of hash functions

- **Integrity checks**: publish the SHA-256 of a download; users compare.
- **Digital signatures**: sign $H(m)$ instead of $m$ (hash-then-sign).
- **MACs** (HMAC), **key derivation** (HKDF), **password storage**, blockchains (proof of work, Merkle trees), Git commit IDs.

### MACs and HMAC

A **message authentication code** is a keyed checksum: $t = \text{MAC}_K(m)$. The receiver, who shares $K$, recomputes the tag and compares. A MAC gives **integrity and authentication**, but **not non-repudiation**, because both parties know $K$ and either could have made the tag.

**HMAC** builds a MAC from a hash function:
$$\text{HMAC}_K(m) = H\big((K' \oplus \text{opad}) \parallel H((K' \oplus \text{ipad}) \parallel m)\big)$$
where $K'$ is the key padded to the hash block size and ipad, opad are fixed constants ($\texttt{36}_{16}$ and $\texttt{5C}_{16}$ repeated). The naive $H(K \parallel m)$ is insecure with SHA-256 because of **length-extension attacks**.

### Password storage

Servers must never store passwords in plain text, and a plain fast hash is not enough either.

1. Generate a random **salt** for each user (e.g. 16 bytes), stored in clear next to the hash.
2. Store $H_{\text{slow}}(\text{salt} \parallel \text{password})$ using a deliberately **slow, memory-hard password hashing function**: **Argon2**, **bcrypt**, **scrypt** or **PBKDF2** with many iterations.
3. At login, recompute with the stored salt and compare.

The salt makes identical passwords produce different hashes and defeats precomputed **rainbow tables**; the slowness makes guessing attacks expensive.

> [!EXAMPLE] The avalanche effect
> Real SHA-256 digests (first 16 hex digits shown):
>
> | Input | SHA-256 (start) |
> |---|---|
> | `abc` | `ba7816bf8f01cfea…` |
> | `abd` | `a52d159f262b2c6d…` |
> | `hello` | `2cf24dba5fb0a30e…` |
> | `Hello` | `185f8db32271fe25…` |
>
> One changed letter gives a completely unrelated digest. Each digest is 64 hex digits (256 bits) whether the input is 3 bytes or 3 gigabytes.

> [!EXAMPLE] Birthday bound calculations
> - MD5 (128 bits): collision after about $2^{64}$ hashes, which is within reach of a large attacker even without the clever attacks.
> - SHA-1 (160 bits): generic bound $2^{80}$; the SHAttered attack needed about $2^{63}$.
> - SHA-256: $2^{128}$ for a collision, $2^{256}$ for a preimage.
>
> **Rule**: for $k$-bit collision security you need a $2k$-bit hash.

> [!EXAMPLE] Why salt matters
> Two users choose the password `summer2026`.
>
> - **Unsalted SHA-256**: both rows store the same hash. An attacker who cracks one has both, and a precomputed table of popular passwords cracks them instantly.
> - **Salted bcrypt**: user 1 has salt `x7Qa…`, user 2 has salt `Lp3m…`, so the stored hashes differ. The attacker must attack each user separately, and each guess costs, say, 100 ms instead of a nanosecond.

> [!WATCH-OUT]
> - A hash is **not encryption**: there is no key and no way to "decrypt" a hash. Passwords are *verified* by hashing again, not recovered.
> - A plain hash does **not** authenticate: an attacker who changes the message can recompute the hash. Use a MAC (shared key) or a signature (private key).
> - Collision resistance is about $2^{n/2}$, not $2^n$. A 128-bit hash gives only 64-bit collision security.
> - MD5 and SHA-1 must not be used for signatures or certificates. Fast hashes (even SHA-256) alone are wrong for passwords; use Argon2, bcrypt, scrypt or PBKDF2 with a salt.

## Digital signatures

### Definition

A **digital signature** is a value computed from a message and the signer's **private key** that anyone can check with the signer's **public key**. It provides:

- **Integrity**: any change to the message makes verification fail.
- **Authentication of origin**: only the holder of the private key could produce it.
- **Non-repudiation**: the signer cannot credibly deny having signed, because nobody else has the private key. This is the key difference from a MAC.

Signatures do **not** provide confidentiality: the message itself is usually sent in clear.

**Hash-then-sign** (RSA example):

1. **Sign**: compute $h = H(m)$, then $s = h^d \bmod n$ with the private key. Send $(m, s)$.
2. **Verify**: compute $h' = H(m)$ from the received message and $v = s^e \bmod n$ with the public key. Accept if $v = h'$.

Signing the hash instead of the whole message is faster (one RSA operation for any message length) and safer (textbook RSA signatures on raw messages can be forged). In practice RSA signatures use **RSA-PSS** padding (or the older PKCS#1 v1.5). Other signature schemes are **DSA**, **ECDSA** (elliptic curves; used in many TLS certificates and Bitcoin) and **EdDSA/Ed25519**.

```mermaid
flowchart LR
    subgraph Signer
        M1["Message m"] --> H1["Hash H"]
        H1 --> S1["Sign with private key d"]
        S1 --> SIG["Signature s"]
    end
    subgraph Verifier
        M2["Received m"] --> H2["Hash H: h'"]
        SIG --> V["Verify with public key e: s^e mod n"]
        V --> CMP{"Equal to h'?"}
        H2 --> CMP
        CMP -->|"yes"| OK["Valid"]
        CMP -->|"no"| BAD["Invalid: changed or forged"]
    end
```

### Legal side

In the EU, the **eIDAS** regulation recognises electronic signatures. A **qualified electronic signature** (made with a qualified certificate on a secure signature device) has the same legal effect as a handwritten signature in every member state, including Hungary.

### Intuition

A handwritten signature is the same on every document, so it can be copied. A digital signature depends on the **document** (through its hash) and on a **private key** that never leaves the signer. Copying it onto another document does not work, because the hash would not match.

> [!EXAMPLE] Toy RSA signature with $n = 3233$
> Alice's keys: public $(3233, 17)$, private $(3233, 2753)$. Suppose her message hashes to $h = 123$ (real hashes are 256 bits; this is a toy).
>
> - **Sign**: $s = 123^{2753} \bmod 3233 = 2746$. Alice sends the message and $s = 2746$.
> - **Verify**: Bob computes $2746^{17} \bmod 3233 = 123$ and hashes the received message himself. It also gives 123, so the signature is valid.
> - If Eve changes the message, its hash is, say, 124. Bob still gets $s^e \bmod n = 123 \ne 124$, so verification fails. To make a valid signature for 124, Eve would need $d$.

> [!EXAMPLE] Signature or MAC?
> | Scenario | Right tool | Why |
> |---|---|---|
> | A software vendor ships updates to millions of devices | Signature | Devices hold only the public key; nobody else can sign |
> | Two microservices of one company authenticate API calls | HMAC | Both sides trusted, shared key, much faster |
> | A contract must be enforceable in court | Signature (qualified) | Non-repudiation |
> | A session cookie must not be changed by the user | HMAC | Only the server checks it |

> [!WATCH-OUT]
> - **Sign with the private key, verify with the public key.** The reverse is wrong.
> - A signature proves that the holder of the private key signed; it proves *who that is* only if the public key is bound to the person by a trusted certificate (PKI).
> - If the private key is stolen, signatures can be forged; the certificate must then be **revoked**.
> - Signing does not encrypt. To get confidentiality as well, also encrypt (sign, then encrypt to the receiver).

## Hybrid encryption

### Definition

**Hybrid encryption** combines the strengths of both worlds: an asymmetric algorithm transports or agrees on a random **session key**, and a fast symmetric algorithm encrypts the actual data with that key.

**Key transport (e.g. with RSA)**:

1. The sender generates a random session key $K$ (e.g. 256 bits).
2. Encrypts the data: $C_{\text{data}} = \text{AES-GCM}_K(m)$.
3. Encrypts the key: $C_{\text{key}} = \text{RSA-OAEP}_{PU_B}(K)$ (a **digital envelope**).
4. Sends $(C_{\text{key}}, C_{\text{data}})$. The receiver decrypts $K$ with his private key, then the data with $K$.

**Key agreement (e.g. with ECDHE)**: both sides derive the session key from a Diffie–Hellman exchange. This is what TLS 1.3 does.

Hybrid encryption is used in **TLS/HTTPS**, **S/MIME** and **PGP/GPG** e-mail, **SSH**, and messaging apps (Signal protocol).

```mermaid
flowchart LR
    K["Random session key K"] --> AES["AES-GCM encrypt"]
    M["Large message m"] --> AES
    AES --> CD["Encrypted data"]
    K --> RSA["RSA-OAEP with Bob's public key"]
    RSA --> CK["Encrypted key: digital envelope"]
    CD --> OUT["Send both to Bob"]
    CK --> OUT
```

### Intuition

You put a large parcel in a strong box locked with a cheap but unbreakable combination lock (AES), then post the combination in a tiny envelope that only the receiver can open (RSA). The expensive public-key operation is done once, on 32 bytes, no matter whether the parcel is an e-mail or a 4 GB video.

> [!EXAMPLE] An encrypted and signed e-mail (S/MIME or PGP)
> Alice sends a contract to Bob.
>
> 1. Alice hashes the contract and signs the hash with **her private key**.
> 2. She generates a random AES key $K$ and encrypts the contract plus the signature with $K$.
> 3. She encrypts $K$ with **Bob's public key** (from Bob's certificate).
> 4. Bob decrypts $K$ with **his private key**, decrypts the contract, then verifies the signature with **Alice's public key**.
>
> Result: confidentiality (only Bob reads it), integrity, authentication and non-repudiation. Four keys used, two of each person's pair.

> [!EXAMPLE] Why not RSA for everything?
> A 2048-bit RSA key can encrypt at most about 190 bytes per operation with OAEP (SHA-256), and each private-key operation takes around a millisecond. A 1 GB file would need over 5 million RSA operations. AES-GCM encrypts the same file in well under a second on a laptop with AES hardware instructions.

> [!WATCH-OUT]
> - The session key must be **fresh and random** for each message or session; reusing it, or deriving it from a weak random number generator, breaks everything.
> - With RSA key transport, stealing the server's private key later lets an attacker decrypt every recorded session (**no forward secrecy**). That is why TLS 1.3 removed RSA key transport and uses ephemeral (EC)DHE only.
> - Hybrid encryption still needs **authentic** public keys: encrypting $K$ to a fake "Bob" key gives it to the attacker.

## Public Key Infrastructure: certificates and CAs

### Definition

A **Public Key Infrastructure (PKI)** is the set of roles, policies, procedures, hardware and software needed to create, distribute, store, use and revoke **digital certificates**. Its purpose is to bind public keys to identities in a way others can trust.

A **digital certificate** (public-key certificate) is a data structure, signed by a **certificate authority**, that says "this public key belongs to this subject". The standard format is **X.509 v3** (ITU-T, profiled for the internet in RFC 5280).

### X.509 v3 certificate fields

| Field | Content |
|---|---|
| Version | v3 |
| Serial number | Unique per issuing CA (used in revocation lists) |
| Signature algorithm | e.g. sha256WithRSAEncryption, ecdsa-with-SHA256 |
| **Issuer** | Distinguished name of the CA that signed it |
| **Validity** | notBefore and notAfter dates |
| **Subject** | Distinguished name of the owner, e.g. CN=www.unideb.hu |
| **Subject public key info** | The owner's public key and its algorithm |
| Extensions (v3) | Key usage, extended key usage (e.g. server authentication), **basic constraints** (CA: true/false, path length), **subject alternative name** (DNS names), CRL distribution points, authority information access (OCSP URL), subject/authority key identifiers |
| **CA's signature** | The issuer's digital signature over all fields above |

The certificate contains only the **public** key. The private key stays with the subject.

### Roles

| Role | Task |
|---|---|
| **Certificate authority (CA)** | Issues and signs certificates, publishes revocation information; trusted third party |
| **Registration authority (RA)** | Verifies the identity of applicants before the CA issues; does not sign certificates |
| **Root CA** | Top of the hierarchy; its certificate is **self-signed** and pre-installed in operating systems and browsers (the **trust store**); kept offline |
| **Intermediate (subordinate) CA** | Certified by the root (or another intermediate); issues end-entity certificates day to day |
| **End entity (subscriber)** | The server, person or device that owns the certificate |
| **Relying party** | Whoever checks the certificate (e.g. your browser) |
| **Repository / validation services** | Publish certificates, CRLs and OCSP responses |

**Validation levels** of web certificates: **DV** (domain validated: control of the domain is proven, e.g. with Let's Encrypt's ACME protocol), **OV** (organisation validated) and **EV** (extended validation).

### Life cycle of a certificate

1. The subject generates a key pair and creates a **CSR** (certificate signing request, PKCS#10) containing the public key and the identity, signed with the private key.
2. The RA checks the identity.
3. The CA issues the certificate by signing it.
4. The certificate is used until it **expires** or is **revoked** (key compromise, change of data, CA compromise).
5. Renewal: a new certificate (ideally with a new key pair).

### Chain of trust

```mermaid
flowchart TD
    ROOT["Root CA certificate: self-signed, in the trust store"] -->|"signs"| INT["Intermediate CA certificate"]
    INT -->|"signs"| LEAF["Server certificate: www.example.com"]
    LEAF -.->|"presented by the server with the intermediate"| BR["Browser"]
    BR -.->|"trusts because the root is pre-installed"| ROOT
```

### Intuition

A certificate is like a passport. The passport (certificate) states your name (subject) and has your photo (public key). It is trusted because a government (CA) issued it with anti-forgery features (the CA's signature), and border officers (browsers) already know what genuine passports from that government look like (the trust store).

> [!EXAMPLE] Reading a certificate
> A browser shows these details for a bank website:
>
> - Subject: CN=online.examplebank.hu, O=Example Bank Zrt., C=HU
> - Issuer: CN=Example TLS RSA CA G2 (an intermediate CA)
> - Validity: 2026-03-01 to 2027-03-31
> - Public key: RSA 2048 bits
> - Subject alternative names: online.examplebank.hu, www.examplebank.hu
> - Basic constraints: CA = false
> - Key usage: digital signature, key encipherment; extended key usage: TLS web server authentication
> - Signature algorithm: sha256WithRSAEncryption
>
> Interpretation: an OV certificate (it names the organisation) for two host names, issued by an intermediate CA, that cannot itself issue certificates (CA = false).

> [!EXAMPLE] Why intermediate CAs?
> The root CA's private key is the most valuable secret in the hierarchy: if it leaks, every certificate below it is worthless and the root must be removed from every trust store in the world. So the root key is kept **offline** in a hardware security module (HSM) in a vault and is used only to sign a few intermediate certificates. If an intermediate is compromised, the root revokes just that intermediate.

> [!WATCH-OUT]
> - A certificate is **public**; it contains no secret. Having someone's certificate does not let you impersonate them; you would need the private key.
> - The CA **signs** the certificate with **its own private key**. It never knows or needs the subject's private key.
> - The RA checks identities but does **not** sign certificates.
> - A self-signed certificate proves nothing by itself, except for roots that the user has deliberately placed in the trust store.

## Certificate validation, revocation, trust models and TLS

### Certificate validation

When a browser receives a server certificate, it builds a **certification path** to a trusted root and checks, for **every** certificate in the chain:

1. The **signature** verifies with the issuer's public key (the next certificate up).
2. The current date is within the **validity period**.
3. The certificate is **not revoked** (CRL or OCSP).
4. Issuer certificates have **basic constraints CA = true** (and the path length limit is respected); key usage allows the purpose.
5. The chain ends at a root in the **trust store**.
6. For the leaf: the **host name** in the URL matches a subject alternative name.

### Revocation

A certificate may need to be invalidated before it expires (stolen key, wrong data, employee leaves).

| Mechanism | How it works | Pros / cons |
|---|---|---|
| **CRL** (Certificate Revocation List) | The CA periodically publishes a signed list of revoked serial numbers | Simple, works offline; lists grow large and may be hours or days old |
| **OCSP** (Online Certificate Status Protocol) | Client asks the CA's OCSP responder "is serial X good?"; signed answer good / revoked / unknown | Fresher, small; extra round trip, privacy leak (the CA learns which sites you visit), "soft-fail" if the responder is down |
| **OCSP stapling** | The server fetches a fresh signed OCSP response and sends it in the TLS handshake | Fast and private |
| **Short-lived certificates** | Validity of days to weeks; revocation matters less | Requires automation (ACME) |

**Certificate Transparency (CT)** adds public, append-only logs of all issued certificates, so a wrongly issued certificate for your domain can be detected.

### Trust models

| Model | Idea | Example |
|---|---|---|
| **Hierarchical** | One or a few roots; trust flows down the tree | Web PKI, corporate PKI |
| **Multiple roots (browser model)** | Many independent roots in the trust store; any of them can vouch for any site | Browsers and operating systems |
| **Cross-certification / bridge CA** | CAs of different hierarchies sign each other's certificates | Linking government PKIs |
| **Web of trust** | No CAs; users sign each other's keys; trust if enough people you trust have signed | PGP / GnuPG |
| **Trust on first use (TOFU)** | Accept the key the first time, warn if it changes | SSH host keys |

### TLS handshake (TLS 1.3, simplified)

**TLS** (Transport Layer Security, successor of SSL) protects HTTPS. Its handshake uses every tool from this lesson:

1. **ClientHello**: supported cipher suites, a random value and the client's **ECDHE key share**.
2. **ServerHello**: chosen suite and the server's **ECDHE key share**. Both sides now compute the shared secret and derive handshake keys; everything after this is encrypted.
3. Server sends its **Certificate** (chain), **CertificateVerify** (a **signature** with the server's private key over the handshake so far, proving it owns the certificate's key) and **Finished** (an HMAC over the handshake).
4. The client **validates the certificate chain**, verifies the signature, and sends its own **Finished**.
5. **Application data** is exchanged with AES-GCM or ChaCha20-Poly1305 using keys derived (with HKDF) from the ECDHE secret.

TLS 1.3 needs **one round trip** (1-RTT) and only allows forward-secret key exchange and AEAD ciphers.

```mermaid
sequenceDiagram
    participant C as Client (browser)
    participant S as Server
    C->>S: ClientHello with ECDHE key share
    S->>C: ServerHello with ECDHE key share
    Note over C,S: Both compute the shared secret and derive keys
    S->>C: Certificate chain, CertificateVerify signature, Finished
    Note over C: Validate chain to a trusted root, check host name, verify signature
    C->>S: Finished
    C->>S: Application data encrypted with AES-GCM
    S->>C: Application data encrypted with AES-GCM
```

### Intuition

The certificate tells the browser *whose* public key this is; the CertificateVerify signature proves the server *holds* the matching private key right now; the ECDHE exchange produces a fresh secret that nobody else knows; AES-GCM then protects the actual web traffic cheaply. Remove any one of these and the connection is either readable or impersonable.

> [!EXAMPLE] Validating a chain step by step
> The server sends: leaf certificate for `shop.example.hu` (issuer: Example Intermediate CA) and the intermediate certificate (issuer: Example Root CA). The browser's trust store contains Example Root CA.
>
> 1. Verify the leaf's signature with the **intermediate's** public key. ✓
> 2. Verify the intermediate's signature with the **root's** public key (from the trust store). ✓
> 3. Validity: today is within both validity periods. ✓
> 4. The intermediate has CA = true; the leaf has CA = false and extended key usage "server authentication". ✓
> 5. OCSP stapled response: leaf status "good". ✓
> 6. The URL host `shop.example.hu` matches a subject alternative name. ✓
>
> All checks pass, so the padlock appears. If the user had typed `example.hu` and that name was not in the certificate, the browser would show a name-mismatch warning even though the chain is valid.

> [!EXAMPLE] What each check stops
> | Attack | Check that stops it |
> |---|---|
> | Eve presents her own self-signed certificate for the bank | Chain does not end in a trusted root |
> | Eve presents a valid certificate for `eve.com` | Host name mismatch |
> | Eve stole the bank's old private key, and the certificate was revoked | CRL / OCSP |
> | Eve copies the bank's real certificate | CertificateVerify: she cannot sign without the private key |
> | Eve records traffic and later steals the server key | Forward secrecy of ephemeral ECDHE |

> [!WATCH-OUT]
> - The padlock means the connection is encrypted and the server proved control of the domain name. It does **not** mean the website is honest; phishing sites can have valid DV certificates.
> - Revocation checking is often "soft-fail": if the OCSP responder cannot be reached, many clients accept the certificate anyway. Stapling and short-lived certificates address this.
> - "SSL" is the old name; SSL 2.0/3.0 and TLS 1.0/1.1 are deprecated. Use TLS 1.2 or 1.3.
> - In the web of trust there is no central authority, so there is no central revocation either.

## Formula and cheat sheet

### Goals and tools

| Goal | Tool |
|---|---|
| Confidentiality | Symmetric (AES) or hybrid encryption |
| Integrity | Hash (detects accidents), MAC, signature |
| Authentication | MAC (shared key), signature (private key), certificate |
| Non-repudiation | Digital signature only |

### Symmetric

| Item | Remember |
|---|---|
| Kerckhoffs | Only the key is secret, the algorithm is public |
| Key space | $k$ bits → $2^k$ keys, average brute force $2^{k-1}$ tries |
| Keys for $n$ users | $n(n-1)/2$ symmetric; $n$ pairs ($2n$ keys) asymmetric |
| One-time pad | $C = P \oplus K$, random key, as long as message, used once → perfect secrecy |
| DES | 64-bit block, 56-bit key, 16 Feistel rounds; broken |
| 3DES | EDE, 168-bit key, ~112-bit security; deprecated |
| AES | Rijndael, SPN, 128-bit block; keys 128/192/256 → 10/12/14 rounds |
| AES round | SubBytes (non-linear S-box) → ShiftRows (row $r$ left by $r$) → MixColumns → AddRoundKey (XOR) |
| AES extras | Initial AddRoundKey; last round has no MixColumns; AES-128 uses 11 round keys |
| Modes | ECB (leaks patterns), CBC ($C_i = E_K(P_i \oplus C_{i-1})$, random IV), CTR (keystream, unique nonce), GCM (CTR + tag, AEAD) |

### RSA

| Step | Formula |
|---|---|
| Modulus | $n = pq$ |
| Totient | $\varphi(n) = (p-1)(q-1)$ |
| Public exponent | $\gcd(e, \varphi(n)) = 1$, usually $e = 65537$ |
| Private exponent | $d \equiv e^{-1} \pmod{\varphi(n)}$, via extended Euclid |
| Encrypt / decrypt | $c = m^e \bmod n$, $m = c^d \bmod n$ |
| Sign / verify | $s = H(m)^d \bmod n$, check $s^e \bmod n = H(m)$ |
| Security | Factoring $n$; 2048 bits minimum, 3072 for 128-bit security; OAEP (encryption), PSS (signatures) |
| Toy keys | $p=5, q=11$: $n=55$, $\varphi=40$, $e=3$, $d=27$. $p=61, q=53$: $n=3233$, $\varphi=3120$, $e=17$, $d=2753$ |

### Diffie–Hellman

$A = g^a \bmod p$, $B = g^b \bmod p$, $K = B^a = A^b = g^{ab} \bmod p$. Security: discrete logarithm. Unauthenticated alone (MITM). Ephemeral → forward secrecy. Toy: $p=23$, $g=5$, $a=6$, $b=15$ → $A=8$, $B=19$, $K=2$.

### Hashes and MACs

| Item | Remember |
|---|---|
| Properties | Preimage ($2^n$), second preimage ($2^n$), collision ($2^{n/2}$, birthday), avalanche |
| Broken | MD5 (128), SHA-1 (160) |
| Secure | SHA-2 (SHA-256, SHA-512), SHA-3 (Keccak, sponge) |
| HMAC | $H((K' \oplus \text{opad}) \parallel H((K' \oplus \text{ipad}) \parallel m))$; integrity + authentication, no non-repudiation |
| Passwords | Unique random salt + slow hash (Argon2, bcrypt, scrypt, PBKDF2) |

### PKI

| Item | Remember |
|---|---|
| Certificate | X.509 v3: version, serial, signature algorithm, issuer, validity, subject, public key, extensions, CA signature |
| Roles | CA signs, RA verifies identity, root CA self-signed and offline, intermediates issue |
| Validation | Signatures up the chain, validity dates, revocation, CA flag, trusted root, host name |
| Revocation | CRL (list), OCSP (online query), OCSP stapling, short-lived certificates |
| Trust models | Hierarchical, multiple roots, cross-certification/bridge, web of trust (PGP), TOFU (SSH) |
| TLS 1.3 | ClientHello + key share → ServerHello + key share → Certificate, CertificateVerify, Finished → Finished → AEAD data |

## How it's asked in the exam

The exam text is: *"Algorithmic control: encryptions, digital signatures, hash functions. AES and RSA algorithms. Public Key Infrastructure, certificate authorities."* Expect an essay-style explanation with a few small calculations or diagrams.

### Typical questions

1. **"Compare symmetric and asymmetric encryption."** Definitions, examples (AES vs RSA), a comparison table (keys, speed, key distribution, number of keys $n(n-1)/2$ vs $n$ pairs), and why both are used together (hybrid encryption).
2. **"Describe the AES algorithm."** History (Rijndael, NIST 2001), block and key sizes, number of rounds, the four round steps and what each achieves (confusion, diffusion), last round without MixColumns, key expansion, modes of operation.
3. **"Describe the RSA algorithm"**, often with **"compute the keys for $p$, $q$, $e$ and encrypt $m$"**. Show every step, the check $e \cdot d \bmod \varphi(n) = 1$, and state that security relies on factoring.
4. **"What is a hash function? List its properties and uses."** Preimage, second preimage, collision resistance, avalanche, fixed length; MD5/SHA-1 broken, SHA-2/SHA-3; birthday bound; integrity, signatures, passwords with salt.
5. **"How does a digital signature work? What does it guarantee?"** Draw the sign/verify diagram, hash-then-sign, private key to sign, public key to verify; integrity, authentication, non-repudiation; compare with MAC.
6. **"What is a PKI? What does a certificate contain? What is a CA?"** Roles (CA, RA, root, intermediate), X.509 fields, chain of trust, validation, revocation (CRL, OCSP), trust models.
7. **"Explain how HTTPS protects a connection."** TLS handshake: key exchange, certificate, signature, symmetric encryption.

### How to structure an answer

- **Start with the goal** (which security property the tool provides).
- **Define** the algorithm precisely (formulas for RSA and DH, round structure for AES).
- **Draw** a diagram: sign/verify flow, certificate chain or TLS handshake.
- **Give a small example**: toy RSA numbers, key counts, a ShiftRows or XOR step.
- **State security and limits**: what the security rests on, what attacks exist, current key sizes.

> [!EXAM-TIP]
> For RSA calculations, write the steps in a fixed order and **check each one**: $n = pq$, $\varphi(n) = (p-1)(q-1)$, check $\gcd(e, \varphi(n)) = 1$, find $d$ by extended Euclid, **verify $e \cdot d \bmod \varphi(n) = 1$**, then encrypt with square-and-multiply. Finally, decrypt your ciphertext if time allows: getting the original $m$ back proves the whole calculation.

> [!EXAM-TIP]
> Many points are lost on **which key is used where**. Encryption for confidentiality: receiver's **public** key, receiver's **private** key to decrypt. Signature: sender's **private** key to sign, sender's **public** key to verify. CA: signs certificates with the **CA's private** key; relying parties verify with the **CA's public** key from the CA certificate.

> [!EXAMPLE] A model answer: "What does a digital signature guarantee, and how is it different from a MAC?"
> "A digital signature is computed by hashing the message and transforming the hash with the signer's private key, for example $s = H(m)^d \bmod n$ in RSA. Anyone can verify it with the signer's public key by checking $s^e \bmod n = H(m)$. It guarantees **integrity** (any change alters the hash), **authentication** (only the private-key holder can sign) and **non-repudiation** (nobody else has the private key, so the signer cannot deny it). A MAC such as HMAC also gives integrity and authentication, but it uses a **shared** symmetric key: the receiver could have computed the same tag, so a MAC cannot prove to a third party who created the message and gives no non-repudiation. To connect a public key with a real identity, the key is placed in an X.509 certificate signed by a certificate authority."

## Summary

- **Cryptography** is the main algorithmic control. It provides **confidentiality** (encryption), **integrity** (hashes, MACs, signatures), **authentication** (MACs, signatures, certificates) and **non-repudiation** (signatures only).
- **Kerckhoffs's principle**: the algorithm is public; only the key is secret. A $k$-bit key gives $2^k$ keys; security today means at least 112, usually 128 bits.
- **Classical ciphers** (Caesar, substitution, Vigenère) fall to brute force or frequency analysis. The **one-time pad** is perfectly secure only with a truly random, message-length, never-reused key.
- **Symmetric** crypto (AES) is fast but needs a shared key ($n(n-1)/2$ keys for $n$ users). **Asymmetric** crypto (RSA, DH, ECC) solves key distribution with key pairs but is slow. Real systems use **hybrid encryption**.
- **Block ciphers** need a **mode**: ECB leaks patterns, CBC needs a random IV, CTR needs a unique nonce, **GCM** adds authentication (AEAD).
- **DES** (56-bit key, 16 Feistel rounds) is broken; **3DES** gives ~112-bit security and is deprecated. **AES** (Rijndael) has a 128-bit block, 128/192/256-bit keys and 10/12/14 rounds of SubBytes, ShiftRows, MixColumns and AddRoundKey, with an initial AddRoundKey and no MixColumns in the last round.
- **RSA**: $n = pq$, $\varphi(n) = (p-1)(q-1)$, $e \cdot d \equiv 1 \pmod{\varphi(n)}$, $c = m^e \bmod n$, $m = c^d \bmod n$. Security rests on factoring; use 2048+ bit keys with OAEP or PSS padding; compute powers by square-and-multiply.
- **Diffie–Hellman**: $K = g^{ab} \bmod p$ from public $g^a$ and $g^b$; security from the discrete logarithm; must be authenticated; ephemeral DH gives forward secrecy.
- **Hash functions** give fixed-length digests with preimage, second-preimage and collision resistance (collisions cost $2^{n/2}$, the birthday bound). MD5 and SHA-1 are broken; use SHA-2 or SHA-3. **HMAC** is a keyed hash; passwords need a salt and a slow hash.
- **Digital signatures**: hash, then sign with the private key; verify with the public key. They give integrity, authentication and non-repudiation, but not confidentiality.
- **PKI** binds public keys to identities with **X.509 certificates** signed by **CAs**. Roots are self-signed and pre-installed; intermediates issue certificates; RAs check identity. Validation checks signatures up the chain, dates, revocation (**CRL**, **OCSP**), constraints and the host name. **TLS** combines ECDHE, certificates, signatures and AES-GCM to secure HTTPS.
